import { getSupabaseAdmin } from '../config/supabase.js';
import {
    normalizeCode,
    publicDiscount,
    validateDiscount,
} from '../lib/discounts.js';

function httpError(message, status = 400, code) {
    const err = new Error(message);
    err.status = status;
    if (code) err.code = code;
    return err;
}

/**
 * Looks a code up by its normalized form. The unique index is on `upper(code)`,
 * so this matches however the buyer typed it.
 */
export async function findDiscountCode(env, rawCode) {
    const code = normalizeCode(rawCode);
    if (!code) return null;

    const supabase = getSupabaseAdmin(env);
    const { data, error } = await supabase
        .from('discount_codes')
        .select('*')
        .ilike('code', code)
        .maybeSingle();

    if (error) throw new Error(error.message);
    return data || null;
}

/** How many times this buyer has already used this code. */
async function countUserRedemptions(env, codeId, { userId = null, email = null }) {
    if (!userId && !email) return 0;

    const supabase = getSupabaseAdmin(env);
    let query = supabase
        .from('discount_redemptions')
        .select('id', { count: 'exact', head: true })
        .eq('code_id', codeId);

    query = userId ? query.eq('user_id', userId) : query.eq('email', String(email).toLowerCase());

    const { count } = await query;
    return count || 0;
}

/**
 * The one place a code is checked before it affects a price. Everything that
 * quotes or charges a discount goes through here, so the preview the buyer
 * sees and the amount the card is charged can't diverge.
 */
export async function resolveDiscount(env, rawCode, {
    subtotalCents,
    kind = null,
    userId = null,
    email = null,
} = {}) {
    const record = await findDiscountCode(env, rawCode);
    if (!record) throw httpError("That code isn't recognised.", 404, 'discount_invalid');

    const userRedemptions = await countUserRedemptions(env, record.id, { userId, email });
    const result = validateDiscount(record, { subtotalCents, kind, userRedemptions });

    if (!result.ok) throw httpError(result.reason, 422, 'discount_invalid');

    return {
        record,
        discountCents: result.discountCents,
        totalCents: result.totalCents,
        publicView: publicDiscount(record, result.discountCents),
    };
}

/**
 * Quote-only check for the checkout form: tells the buyer what a code is worth
 * without creating or altering anything.
 */
export async function previewDiscount(env, {
    code,
    subtotalCents,
    kind = null,
    user = null,
    email = null,
}) {
    const subtotal = Math.max(Math.round(Number(subtotalCents) || 0), 0);
    if (!subtotal) throw httpError('Nothing to discount.');

    const { discountCents, totalCents, publicView } = await resolveDiscount(env, code, {
        subtotalCents: subtotal,
        kind,
        userId: user?.id || null,
        email: email || user?.email || null,
    });

    return { discount: publicView, discountCents, subtotalCents: subtotal, totalCents };
}

/** Writes the redemption once the order is actually paid. */
export async function recordRedemption(env, purchase) {
    if (!purchase?.discount_code_id || !purchase.discount_cents) return { recorded: false };

    const supabase = getSupabaseAdmin(env);
    const { error } = await supabase.rpc('record_discount_redemption', {
        p_code_id: purchase.discount_code_id,
        p_purchase_id: purchase.id,
        p_amount_cents: purchase.discount_cents,
        p_user_id: purchase.user_id || null,
        p_email: purchase.email || null,
    });

    if (error) {
        console.error('[discounts] Failed to record redemption:', error.message);
        return { recorded: false };
    }
    return { recorded: true };
}

// ---------------------------------------------------------------------------
// Admin CRUD
// ---------------------------------------------------------------------------

export async function listDiscountCodes(env) {
    const supabase = getSupabaseAdmin(env);

    const [{ data: codes, error }, { data: redemptions }] = await Promise.all([
        supabase.from('discount_codes').select('*').order('created_at', { ascending: false }),
        supabase
            .from('discount_redemptions')
            .select('code_id, amount_discounted_cents, created_at')
            .order('created_at', { ascending: false })
            .limit(1000),
    ]);

    if (error) throw new Error(error.message);

    // Total given away per code, so the admin can see what a promotion cost.
    const savings = new Map();
    for (const row of redemptions || []) {
        savings.set(row.code_id, (savings.get(row.code_id) || 0) + (row.amount_discounted_cents || 0));
    }

    return {
        codes: (codes || []).map((c) => ({ ...c, total_discounted_cents: savings.get(c.id) || 0 })),
        totalDiscounted: [...savings.values()].reduce((sum, v) => sum + v, 0),
    };
}

function codePayload(body, { partial = false } = {}) {
    const out = {};
    const set = (key, value) => {
        if (!partial || value !== undefined) out[key] = value;
    };

    if (body.code !== undefined || !partial) {
        const code = normalizeCode(body.code);
        if (!code) throw httpError('A code is required.');
        if (!/^[A-Z0-9._-]{2,40}$/.test(code)) {
            throw httpError('Codes may use letters, numbers, dots, dashes and underscores (2–40 characters).');
        }
        out.code = code;
    }

    if (body.discount_type !== undefined || !partial) {
        if (!['percent', 'fixed'].includes(body.discount_type)) throw httpError('Unknown discount type.');
        out.discount_type = body.discount_type;
    }

    if (body.value !== undefined || !partial) {
        const type = out.discount_type || body.discount_type;
        const value = Math.round(Number(body.value) || 0);
        if (value <= 0) throw httpError('Enter a discount value.');
        if (type === 'percent' && value > 100) throw httpError('A percentage discount cannot exceed 100%.');
        out.value = value;
    }

    set('description', body.description || null);
    set('kind', body.kind || 'promo');
    set('applies_to', body.applies_to || 'all');
    set('min_subtotal_cents', Math.max(Math.round(Number(body.min_subtotal_cents) || 0), 0));
    set('max_discount_cents', body.max_discount_cents ? Math.round(Number(body.max_discount_cents)) : null);
    set('max_redemptions', body.max_redemptions ? Math.round(Number(body.max_redemptions)) : null);
    set('per_user_limit', body.per_user_limit ? Math.round(Number(body.per_user_limit)) : null);
    set('starts_at', body.starts_at || null);
    set('expires_at', body.expires_at || null);
    set('active', body.active === undefined ? true : !!body.active);

    return out;
}

export async function createDiscountCode(env, adminUser, body) {
    const supabase = getSupabaseAdmin(env);
    const row = { ...codePayload(body), created_by: adminUser?.id || null };

    const { data, error } = await supabase.from('discount_codes').insert(row).select().single();
    if (error) {
        if (error.code === '23505') throw httpError('That code already exists.', 409);
        throw new Error(error.message);
    }
    return { code: data };
}

export async function updateDiscountCode(env, id, body) {
    const supabase = getSupabaseAdmin(env);
    const patch = codePayload(body, { partial: true });

    const { data, error } = await supabase
        .from('discount_codes')
        .update(patch)
        .eq('id', id)
        .select()
        .maybeSingle();

    if (error) {
        if (error.code === '23505') throw httpError('That code already exists.', 409);
        throw new Error(error.message);
    }
    if (!data) throw httpError('Code not found', 404);
    return { code: data };
}

export async function deleteDiscountCode(env, id) {
    const supabase = getSupabaseAdmin(env);
    const { error } = await supabase.from('discount_codes').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return { ok: true };
}
