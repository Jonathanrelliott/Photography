/**
 * Discount code rules, shared by the checkout API and the admin UI so the
 * price quoted to a buyer and the price actually charged come from the same
 * arithmetic. The server is still the authority — the client only uses this to
 * describe a code, never to decide what someone pays.
 */

/**
 * Every code is an ordinary promotion. Standing eligibility discounts
 * (military, first responder, student) were deliberately dropped: the only
 * free way to check eligibility is a tick-box, which is an honour system
 * rather than verification, and the services that verify properly are paid.
 *
 * To give someone a discount that depends on who they are, confirm it yourself
 * and issue a single-use code — real verification, and it can't spread.
 *
 * The `kind` column still exists and its check constraint still permits the
 * old values, so any historical row keeps loading; nothing creates them.
 */
export const DISCOUNT_TYPES = [
    { value: 'percent', label: 'Percentage off' },
    { value: 'fixed', label: 'Fixed amount off' },
];

/** Which purchases a code is allowed against. Mirrors `purchases.kind`. */
export const DISCOUNT_SCOPES = [
    { value: 'all', label: 'Everything' },
    { value: 'credits', label: 'Download bundles only' },
    { value: 'package', label: 'Session packages only' },
    { value: 'photos', label: 'Photo selections only' },
];

/** Codes are matched case- and whitespace-insensitively. */
export function normalizeCode(code) {
    return String(code || '').trim().toUpperCase();
}

/** Human-readable value, e.g. "15% off" or "$10.00 off". */
export function describeDiscount(code) {
    if (!code) return '';
    if (code.discount_type === 'percent') {
        const cap = code.max_discount_cents
            ? ` (up to $${(code.max_discount_cents / 100).toFixed(2)})`
            : '';
        return `${code.value}% off${cap}`;
    }
    return `$${(code.value / 100).toFixed(2)} off`;
}

/**
 * What a code takes off a given subtotal. Never returns more than the
 * subtotal — a fixed $25 code against a $6 download makes the order free, not
 * negative — and never less than zero.
 */
export function computeDiscountCents(code, subtotalCents) {
    const subtotal = Math.max(Math.round(subtotalCents || 0), 0);
    if (!code || !subtotal) return 0;

    let discount = code.discount_type === 'percent'
        ? Math.round(subtotal * (Math.min(code.value, 100) / 100))
        : Math.round(code.value);

    if (code.max_discount_cents) discount = Math.min(discount, code.max_discount_cents);

    return Math.max(Math.min(discount, subtotal), 0);
}

/**
 * Every reason a code can be refused, in one place. Returns `{ ok }` or
 * `{ ok: false, reason }` with wording meant for the buyer.
 *
 * `redemptionCount` and `userRedemptions` are passed in rather than read here
 * so this stays a pure function the client can also run.
 */
export function validateDiscount(code, {
    subtotalCents = 0,
    kind = null,
    userRedemptions = 0,
    now = new Date(),
} = {}) {
    if (!code) return { ok: false, reason: "That code isn't recognised." };
    if (!code.active) return { ok: false, reason: 'That code is no longer active.' };

    if (code.starts_at && new Date(code.starts_at) > now) {
        return { ok: false, reason: "That code isn't available yet." };
    }
    if (code.expires_at && new Date(code.expires_at) < now) {
        return { ok: false, reason: 'That code has expired.' };
    }

    if (code.max_redemptions != null && (code.redemption_count || 0) >= code.max_redemptions) {
        return { ok: false, reason: 'That code has been fully claimed.' };
    }
    if (code.per_user_limit != null && userRedemptions >= code.per_user_limit) {
        return { ok: false, reason: "You've already used that code." };
    }

    if (code.applies_to !== 'all' && kind && code.applies_to !== kind) {
        const scope = DISCOUNT_SCOPES.find((s) => s.value === code.applies_to)?.label || code.applies_to;
        return { ok: false, reason: `That code only applies to ${scope.toLowerCase()}.` };
    }

    if (subtotalCents < (code.min_subtotal_cents || 0)) {
        return {
            ok: false,
            reason: `That code needs a subtotal of at least $${((code.min_subtotal_cents || 0) / 100).toFixed(2)}.`,
        };
    }

    const discountCents = computeDiscountCents(code, subtotalCents);
    if (discountCents <= 0) return { ok: false, reason: "That code doesn't apply to this order." };

    return { ok: true, discountCents, totalCents: Math.max(subtotalCents - discountCents, 0) };
}

/** The shape sent to the browser — never the whole row. */
export function publicDiscount(code, discountCents = 0) {
    if (!code) return null;
    return {
        code: code.code,
        description: code.description || null,
        discount_type: code.discount_type,
        value: code.value,
        label: describeDiscount(code),
        discountCents,
    };
}
