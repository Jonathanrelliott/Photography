import { getSupabaseAdmin } from '../config/supabase.js';
import { createRefund, stripeConfigured } from '../lib/stripe.js';
import { adminNotificationRecipients, noReplySender, sendEmail, supportReplyTo } from '../lib/email.js';
import {
  adminNoticeEmail,
  refundEmail,
  refundReplyEmail,
  refundRequestReceivedEmail,
} from '../lib/emailTemplates.js';
import { formatPrice } from '../lib/catalog.js';
import {
  REFUND_METHOD_MAP,
  REFUND_REASON_MAP,
  isOfflineMethod,
  refundableCents,
} from '../lib/refunds.js';

const PURCHASE_FIELDS = `
  id, created_at, paid_at, status, kind, email, customer_name, user_id,
  product_key, product_name, credits_granted, credits_used, credited_to_balance,
  amount_total, currency, payment_method, refunded_amount_cents, refunded_at,
  refund_notes, stripe_payment_intent, stripe_session_id, gallery_id, metadata,
  galleries (id, title, slug)
`;

function httpError(message, status = 400, code) {
  const err = new Error(message);
  err.status = status;
  if (code) err.code = code;
  return err;
}

function siteUrl(env) {
  return String(env.SITE_URL || 'https://editgenlx.com').replace(/\/$/, '');
}

function normalizeEmail(value) {
  const email = String(value || '').trim().toLowerCase();
  return email || null;
}

/** Dollars from the form → integer cents, never negative, never a float. */
function toCents(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) return 0;
  return Math.round(amount * 100);
}

async function loadPurchaseOrThrow(env, purchaseId) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('purchases')
    .select(PURCHASE_FIELDS)
    .eq('id', purchaseId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw httpError('Purchase not found', 404);
  return data;
}

// ---------------------------------------------------------------------------
// Admin console data
// ---------------------------------------------------------------------------

/**
 * Everything the Refunds view needs in one round trip: the refundable orders,
 * the refunds already issued, and the open client requests. Kept to one call
 * because the three lists are read together and cross-reference each other.
 */
export async function listRefundConsole(env, { query = '', status = 'all', limit = 200 } = {}) {
  const supabase = getSupabaseAdmin(env);

  let purchaseQuery = supabase
    .from('purchases')
    .select(PURCHASE_FIELDS)
    .neq('status', 'pending')
    .order('paid_at', { ascending: false, nullsFirst: false })
    .limit(limit);

  if (status !== 'all') purchaseQuery = purchaseQuery.eq('status', status);

  const term = String(query || '').trim();
  if (term) {
    // Order id is an exact lookup; everything else is a substring match on the
    // fields an admin actually has to hand when a client emails in.
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(term);
    const escaped = term.replace(/[,()]/g, ' ');
    purchaseQuery = isUuid
      ? purchaseQuery.eq('id', term)
      : purchaseQuery.or(
        `email.ilike.%${escaped}%,customer_name.ilike.%${escaped}%,product_name.ilike.%${escaped}%,stripe_payment_intent.ilike.%${escaped}%`
      );
  }

  const [{ data: purchases, error: purchaseError }, { data: refunds }, { data: requests }] = await Promise.all([
    purchaseQuery,
    supabase
      .from('refunds')
      .select('*, purchases (id, product_name, email, customer_name, amount_total)')
      .order('created_at', { ascending: false })
      .limit(limit),
    supabase
      .from('refund_requests')
      .select('*, purchases (id, product_name, amount_total, status, payment_method, refunded_amount_cents)')
      .order('created_at', { ascending: false })
      .limit(limit),
  ]);

  if (purchaseError) throw new Error(purchaseError.message);

  const issued = refunds || [];
  const totals = issued.reduce(
    (acc, refund) => {
      if (refund.status === 'failed') return acc;
      acc.count += 1;
      acc.amount += refund.amount_cents || 0;
      acc.credits += refund.credits_granted || 0;
      if (isOfflineMethod(refund.method)) acc.offlineAmount += refund.amount_cents || 0;
      else acc.stripeAmount += refund.amount_cents || 0;
      return acc;
    },
    { count: 0, amount: 0, credits: 0, offlineAmount: 0, stripeAmount: 0 }
  );

  return {
    purchases: purchases || [],
    refunds: issued,
    requests: requests || [],
    totals: {
      ...totals,
      openRequests: (requests || []).filter((r) => r.status === 'open' || r.status === 'reviewing').length,
    },
    stripeReady: stripeConfigured(env),
  };
}

// ---------------------------------------------------------------------------
// Issuing a refund
// ---------------------------------------------------------------------------

/**
 * Issues a refund against a purchase and records it.
 *
 * Two paths, one record. `method: 'stripe'` reverses the original charge
 * through the API first and only writes the ledger row once Stripe confirms.
 * Every other method — cash handed back, a check, a Venmo transfer — moved the
 * money outside this system already, so nothing is called and the row (with
 * its `reference`) *is* the receipt.
 *
 * Ordering is deliberate: money moves before anything is revoked, and the
 * ledger write is the atomic step that can reject an over-refund. A failure
 * after the Stripe call still lands the row, so the books can never show less
 * refunded than Stripe actually paid out.
 */
export async function issueRefund(env, adminUser, {
  purchaseId,
  amount,
  amountCents,
  method = 'stripe',
  reasonCode = 'other',
  reason = '',
  reference = '',
  credits = 0,
  revokeAccess = null,
  reverseCredits = null,
  notifyCustomer = true,
  recordInFinance = true,
  requestId = null,
} = {}) {
  if (!purchaseId) throw httpError('purchaseId is required');
  if (!REFUND_METHOD_MAP[method]) throw httpError(`Unknown refund method "${method}"`);

  const supabase = getSupabaseAdmin(env);
  const purchase = await loadPurchaseOrThrow(env, purchaseId);

  if (purchase.status !== 'paid' && purchase.status !== 'partially_refunded') {
    throw httpError(`This purchase is ${purchase.status} — only a paid purchase can be refunded.`, 409);
  }

  const cents = amountCents != null ? Math.max(Math.round(Number(amountCents) || 0), 0) : toCents(amount);
  const creditGrant = Math.max(Math.round(Number(credits) || 0), 0);
  const remaining = refundableCents(purchase);

  if (!cents && !creditGrant) {
    throw httpError('Enter an amount to refund, or a number of credits to grant.');
  }
  if (cents > remaining) {
    throw httpError(
      `Only ${formatPrice(remaining)} is still refundable on this order (${formatPrice(purchase.refunded_amount_cents || 0)} already refunded).`,
      409
    );
  }

  // ---- Move the money (Stripe only; offline methods already moved it) ----
  let stripeRefundId = null;
  if (cents > 0 && !isOfflineMethod(method)) {
    if (!purchase.stripe_payment_intent) {
      throw httpError(
        'This order has no Stripe payment to reverse. If you took the money outside Stripe, record the refund with a cash or transfer method instead.',
        409
      );
    }
    const stripeRefund = await createRefund(env, {
      payment_intent: purchase.stripe_payment_intent,
      amount: cents,
      // Stripe only accepts its own three reasons; ours are richer, so the
      // real reason rides along as metadata and stays readable in the
      // dashboard next to the charge.
      ...(reasonCode === 'chargeback' ? { reason: 'fraudulent' } : {}),
      metadata: {
        purchase_id: purchase.id,
        reason_code: reasonCode,
        issued_by: adminUser?.email || adminUser?.id || 'admin',
      },
    }, {
      // Same order + same amount + same reason within a retry is one refund,
      // not two. Without this a double-clicked button pays out twice.
      idempotencyKey: `refund_${purchase.id}_${cents}_${reasonCode}_${purchase.refunded_amount_cents || 0}`,
    });
    stripeRefundId = stripeRefund?.id || null;
  }

  // ---- Record it (atomic: rejects an over-refund, rolls up the status) ----
  const { data: refund, error: recordError } = await supabase.rpc('record_refund', {
    p_purchase_id: purchase.id,
    p_amount_cents: cents,
    p_method: method,
    p_reason_code: reasonCode,
    p_reason: reason || REFUND_REASON_MAP[reasonCode]?.label || null,
    p_reference: reference || null,
    p_credits_granted: creditGrant,
    p_stripe_refund_id: stripeRefundId,
    p_request_id: requestId || null,
    p_booking_id: purchase.metadata?.booking_id || null,
    p_issued_by: adminUser?.id || null,
    p_metadata: {
      admin_email: adminUser?.email || null,
      offline: isOfflineMethod(method),
    },
  });

  if (recordError) {
    // The money is already gone when this fires on a Stripe refund, so shout
    // about it — the books now disagree with Stripe until someone fixes it.
    if (stripeRefundId) {
      console.error(
        `[refunds] URGENT: Stripe refund ${stripeRefundId} succeeded but was not recorded:`,
        recordError.message
      );
    }
    throw httpError(recordError.message, 409);
  }

  const refundRow = Array.isArray(refund) ? refund[0] : refund;
  const { data: updated } = await supabase
    .from('purchases')
    .select(PURCHASE_FIELDS)
    .eq('id', purchase.id)
    .maybeSingle();

  const fullyRefunded = (updated?.status || purchase.status) === 'refunded';

  // ---- Take back what the money paid for ----
  // A full refund revokes by default; a partial one leaves access alone unless
  // asked, since the client kept part of what they bought.
  const shouldRevoke = revokeAccess === null ? fullyRefunded : !!revokeAccess;
  const shouldReverseCredits = reverseCredits === null ? fullyRefunded : !!reverseCredits;

  if (shouldRevoke) {
    const { error: revokeError } = await supabase
      .from('photo_purchases')
      .delete()
      .eq('purchase_id', purchase.id);
    if (revokeError) console.error('[refunds] Failed to revoke entitlements:', revokeError.message);
  }

  if (shouldReverseCredits) {
    await reverseCreditsForPurchase(env, purchase);
  }

  // ---- Credits granted instead of (or alongside) money ----
  if (creditGrant > 0) {
    await grantCreditsForPurchase(env, purchase, creditGrant, reason || REFUND_REASON_MAP[reasonCode]?.label || 'refund');
  }

  // ---- Keep the books honest ----
  if (recordInFinance && cents > 0) {
    const { error: financeError } = await supabase.from('finance_entries').insert({
      type: 'expense',
      amount_cents: cents,
      description: `Refund — ${purchase.product_name || 'Order'} (${(purchase.email || 'guest')})`,
      category: 'Refund',
      occurred_on: new Date().toISOString().slice(0, 10),
      gallery_id: purchase.gallery_id || null,
      created_by: adminUser?.id || null,
      purchase_id: purchase.id,
      refund_id: refundRow?.id || null,
      source: 'refund',
    });
    // 23505 means this refund is already booked — a resubmit, not a new cost.
    if (financeError && financeError.code !== '23505') {
      console.error('[refunds] Finance entry failed:', financeError.message);
    }
  }

  // ---- Close the request that asked for this, if any ----
  if (requestId) {
    await supabase
      .from('refund_requests')
      .update({ status: 'resolved', resolved_at: new Date().toISOString() })
      .eq('id', requestId);
  }

  if (notifyCustomer) {
    await sendRefundEmail(env, { purchase: updated || purchase, refund: refundRow, credits: creditGrant })
      .catch((err) => console.error('[refunds] Customer email failed:', err.message));
  }

  return { refund: refundRow, purchase: updated || purchase, revoked: shouldRevoke };
}

/**
 * Reverses credits a purchase put on an account. Only ever claws back what
 * this purchase actually granted, and never below zero — the RPC would happily
 * write a negative balance, and a client who already spent their credits
 * shouldn't end up owing us.
 */
async function reverseCreditsForPurchase(env, purchase) {
  if (!purchase.user_id || !purchase.credited_to_balance) return;
  const granted = Math.max((purchase.credits_granted || 0) - (purchase.credits_used || 0), 0);
  if (granted <= 0) return;

  const supabase = getSupabaseAdmin(env);
  const { data: profile } = await supabase
    .from('profiles')
    .select('download_credits')
    .eq('id', purchase.user_id)
    .maybeSingle();

  const take = Math.min(granted, profile?.download_credits ?? 0);
  if (take <= 0) return;

  const { error } = await supabase.rpc('grant_download_credits', {
    p_user_id: purchase.user_id,
    p_credits: -take,
    p_purchase_id: purchase.id,
    p_reason: 'refund',
  });
  if (error) console.error('[refunds] Credit reversal failed:', error.message);
}

/**
 * Grants credits tied to a purchase. A registered buyer gets them on their
 * account balance; a guest has no balance to credit, so the downloads are
 * added to the purchase itself and show up as "remaining" on their permanent
 * delivery page.
 */
async function grantCreditsForPurchase(env, purchase, credits, reason) {
  const supabase = getSupabaseAdmin(env);

  if (purchase.user_id) {
    const { error } = await supabase.rpc('grant_download_credits', {
      p_user_id: purchase.user_id,
      p_credits: credits,
      p_purchase_id: purchase.id,
      p_reason: reason,
    });
    if (error) throw new Error(error.message);
    return { target: 'account', credits };
  }

  const { error } = await supabase
    .from('purchases')
    .update({ credits_granted: (purchase.credits_granted || 0) + credits })
    .eq('id', purchase.id);
  if (error) throw new Error(error.message);
  return { target: 'purchase', credits };
}

/**
 * The photo-quality remedy from Section 6 of the policy: no money moves, the
 * client receives universal download credits. Recorded as a refund row with a
 * zero amount so it shows up in the same history as everything else.
 */
export async function grantDisputeCredits(env, adminUser, {
  purchaseId,
  credits,
  reason = '',
  notifyCustomer = true,
} = {}) {
  const count = Math.max(Math.round(Number(credits) || 0), 0);
  if (!count) throw httpError('Enter how many credits to grant.');

  return issueRefund(env, adminUser, {
    purchaseId,
    amountCents: 0,
    method: 'credits',
    reasonCode: 'quality_dispute',
    reason: reason || 'Disputed Photo Quality',
    credits: count,
    revokeAccess: false,
    reverseCredits: false,
    recordInFinance: false,
    notifyCustomer,
  });
}

// ---------------------------------------------------------------------------
// Offline (cash) sales
// ---------------------------------------------------------------------------

/**
 * Records money taken outside Stripe — cash at a game, a check in the mail —
 * as a real purchase row. Without this a cash sale exists nowhere, so there is
 * nothing to refund later; with it, cash in and cash out use exactly the same
 * screens as a card payment.
 */
export async function recordOfflinePayment(env, adminUser, {
  amount,
  amountCents,
  paymentMethod = 'cash',
  kind = 'credits',
  productName = '',
  email = '',
  customerName = '',
  credits = 0,
  galleryId = null,
  bookingId = null,
  reference = '',
  note = '',
  recordInFinance = true,
} = {}) {
  const supabase = getSupabaseAdmin(env);
  const cents = amountCents != null ? Math.max(Math.round(Number(amountCents) || 0), 0) : toCents(amount);
  const creditCount = Math.max(Math.round(Number(credits) || 0), 0);
  const buyerEmail = normalizeEmail(email);

  if (!['photos', 'credits', 'package'].includes(kind)) throw httpError('Unknown purchase kind');
  if (paymentMethod === 'stripe') throw httpError('Use Stripe checkout for card payments — this records off-platform money only.');
  if (!cents && !creditCount) throw httpError('Enter the amount collected.');

  // Fold the sale onto an existing account when we already know one behind
  // this email, so the credits land on their balance rather than being stranded
  // on a guest order. When we don't, the purchase stays a guest bundle — its
  // credits are still spendable from the permanent delivery link, and
  // `attachGuestPurchases` claims the order if they later sign up with it.
  let userId = null;
  if (buyerEmail) {
    const { data: known } = await supabase
      .from('purchases')
      .select('user_id')
      .eq('email', buyerEmail)
      .not('user_id', 'is', null)
      .limit(1)
      .maybeSingle();
    userId = known?.user_id || null;
  }

  const now = new Date().toISOString();
  const { data: purchase, error } = await supabase
    .from('purchases')
    .insert({
      user_id: userId,
      email: buyerEmail,
      customer_name: customerName || null,
      kind,
      status: 'paid',
      gallery_id: galleryId || null,
      product_name: productName || (kind === 'package' ? 'Session package' : 'Download credits'),
      credits_granted: creditCount,
      amount_total: cents,
      currency: 'usd',
      payment_method: paymentMethod,
      paid_at: now,
      metadata: {
        offline: true,
        reference: reference || null,
        note: note || null,
        recorded_by: adminUser?.email || adminUser?.id || null,
        ...(bookingId ? { booking_id: bookingId } : {}),
      },
    })
    .select(PURCHASE_FIELDS)
    .single();

  if (error) throw new Error(error.message);

  if (userId && creditCount > 0) {
    const { error: creditError } = await supabase.rpc('grant_download_credits', {
      p_user_id: userId,
      p_credits: creditCount,
      p_purchase_id: purchase.id,
      p_reason: `${REFUND_METHOD_MAP[paymentMethod]?.label || paymentMethod} payment`,
    });
    if (creditError) console.error('[refunds] Offline credit grant failed:', creditError.message);
    else await supabase.from('purchases').update({ credited_to_balance: true }).eq('id', purchase.id);
  }

  if (bookingId) {
    const { error: bookingError } = await supabase
      .from('bookings')
      .update({
        payment_status: 'paid',
        payment_method: paymentMethod,
        status: 'confirmed',
        purchase_id: purchase.id,
        amount_cents: cents,
      })
      .eq('id', bookingId);
    if (bookingError) console.error('[refunds] Booking payment update failed:', bookingError.message);
  }

  if (recordInFinance && cents > 0) {
    const { error: financeError } = await supabase.from('finance_entries').insert({
      type: 'income',
      amount_cents: cents,
      description: `${REFUND_METHOD_MAP[paymentMethod]?.label || paymentMethod} payment — ${purchase.product_name}${buyerEmail ? ` (${buyerEmail})` : ''}`,
      category: kind === 'package' ? 'Bookings' : 'Downloads',
      occurred_on: now.slice(0, 10),
      gallery_id: galleryId || null,
      created_by: adminUser?.id || null,
      purchase_id: purchase.id,
      source: 'purchase',
    });
    if (financeError && financeError.code !== '23505') {
      console.error('[refunds] Finance entry failed:', financeError.message);
    }
  }

  return { purchase };
}

// ---------------------------------------------------------------------------
// Client refund requests
// ---------------------------------------------------------------------------

export async function createRefundRequest(env, user, {
  purchaseId = null,
  bookingId = null,
  email = '',
  customerName = '',
  reasonCode = 'other',
  details = '',
  preferredOutcome = 'refund',
} = {}) {
  const supabase = getSupabaseAdmin(env);
  const contactEmail = normalizeEmail(email) || normalizeEmail(user?.email);

  if (!contactEmail) throw httpError('An email address is required so we can reply.');
  if (!String(details || '').trim()) throw httpError('Tell us what went wrong so we can look into it.');
  if (!['refund', 'replacement', 'credits', 'reschedule'].includes(preferredOutcome)) {
    throw httpError('Unknown preferred outcome');
  }

  // A request may only point at an order the requester can actually see —
  // otherwise anyone could file against a stranger's order id and learn from
  // the reply whether it exists.
  if (purchaseId) {
    const { data: purchase } = await supabase
      .from('purchases')
      .select('id, user_id, email')
      .eq('id', purchaseId)
      .maybeSingle();

    const owns = purchase && (
      (user?.id && purchase.user_id === user.id) ||
      (purchase.email && purchase.email === contactEmail)
    );
    if (!owns) throw httpError('We could not match that order to your account or email address.', 403);
  }

  const { data, error } = await supabase
    .from('refund_requests')
    .insert({
      purchase_id: purchaseId || null,
      booking_id: bookingId || null,
      user_id: user?.id || null,
      email: contactEmail,
      customer_name: customerName || null,
      reason_code: reasonCode || 'other',
      details: String(details).trim().slice(0, 4000),
      preferred_outcome: preferredOutcome,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  await notifyAdminsOfRequest(env, data).catch((err) => {
    console.error('[refunds] Admin request notification failed:', err.message);
  });
  await acknowledgeRequest(env, data).catch((err) => {
    console.error('[refunds] Request acknowledgement failed:', err.message);
  });

  return { request: data };
}

export async function listRefundRequests(env, { status = 'all' } = {}) {
  const supabase = getSupabaseAdmin(env);
  let query = supabase
    .from('refund_requests')
    .select('*, purchases (id, product_name, amount_total, status, payment_method, refunded_amount_cents)')
    .order('created_at', { ascending: false });

  if (status !== 'all') query = query.eq('status', status);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return { requests: data || [] };
}

export async function updateRefundRequest(env, id, { status, adminNotes, reply } = {}) {
  const supabase = getSupabaseAdmin(env);
  const patch = {
    ...(status ? { status } : {}),
    ...(adminNotes !== undefined ? { admin_notes: adminNotes || null } : {}),
    ...(status === 'resolved' || status === 'declined' ? { resolved_at: new Date().toISOString() } : {}),
  };

  const { data, error } = await supabase
    .from('refund_requests')
    .update(patch)
    .eq('id', id)
    .select('*, purchases (id, product_name, amount_total, status, payment_method, refunded_amount_cents)')
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw httpError('Refund request not found', 404);

  if (reply && data.email) {
    const replyTo = supportReplyTo(env);
    await sendEmail(env, {
      to: data.email,
      from: noReplySender(env),
      replyTo,
      ...refundReplyEmail({ message: reply, requestId: data.id, contact: replyTo }),
    }).catch((err) => console.error('[refunds] Request reply failed:', err.message));
  }

  return { request: data };
}

/** A client's own refund requests, shown alongside their order history. */
export async function listMyRefundRequests(env, user) {
  const supabase = getSupabaseAdmin(env);
  const userId = user?.id || null;
  const email = normalizeEmail(user?.email);

  let query = supabase
    .from('refund_requests')
    .select('id, purchase_id, status, reason_code, preferred_outcome, details, admin_notes, created_at, resolved_at')
    .order('created_at', { ascending: false })
    .limit(50);

  if (userId && email) {
    query = query.or(`user_id.eq.${userId},email.ilike.${email}`);
  } else if (userId) {
    query = query.eq('user_id', userId);
  } else if (email) {
    query = query.ilike('email', email);
  } else {
    return { requests: [] };
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return { requests: data || [] };
}

// ---------------------------------------------------------------------------
// Email
// ---------------------------------------------------------------------------

async function sendRefundEmail(env, { purchase, refund, credits = 0 }) {
  if (!purchase?.email) return;

  const name = purchase.customer_name ? purchase.customer_name.split(' ')[0] : 'there';
  const amount = refund?.amount_cents ? formatPrice(refund.amount_cents) : '';
  const methodLabel = REFUND_METHOD_MAP[refund?.method]?.label || refund?.method || '';
  const link = `${siteUrl(env)}/purchases/${purchase.id}`;
  const replyTo = supportReplyTo(env);

  const creditsOnly = !refund?.amount_cents && credits > 0;

  // How the money comes back reads very differently depending on the method:
  // a card refund is a wait, cash is already in their hand.
  const timing = refund?.method === 'stripe'
    ? 'It goes back to the card you paid with and typically appears within 5–10 business days, depending on your bank.'
    : refund?.method === 'credits'
      ? 'These credits are redeemable across every gallery on your account and do not expire.'
      : `This was returned by ${methodLabel.toLowerCase()}${refund?.reference ? ` (reference ${refund.reference})` : ''}.`;

  await sendEmail(env, {
    to: purchase.email,
    from: noReplySender(env),
    replyTo,
    ...refundEmail({
      name,
      productName: purchase.product_name || 'your order',
      amount,
      credits,
      creditsOnly,
      timing,
      reason: refund?.reason || null,
      link,
      orderId: purchase.id,
      contact: replyTo,
    }),
  });
}

async function notifyAdminsOfRequest(env, request) {
  const admins = adminNotificationRecipients(env);
  if (!admins.length) return;

  await sendEmail(env, {
    to: admins,
    from: noReplySender(env),
    replyTo: request.email || undefined,
    ...adminNoticeEmail({
      subject: `Refund request — ${request.reason_code}`,
      eyebrowText: 'Refunds',
      title: 'New refund request',
      rows: [
        ['From', request.customer_name || request.email],
        ['Wants', request.preferred_outcome],
        ['Reason', request.reason_code],
        ...(request.purchase_id ? [['Order', request.purchase_id]] : []),
      ],
      message: request.details || null,
      ctaLabel: 'Open the admin dashboard',
      ctaHref: `${siteUrl(env)}/admin`,
      contact: supportReplyTo(env),
    }),
  });
}

/** Section 7, Step 3 of the policy promises an acknowledgement — this is it. */
async function acknowledgeRequest(env, request) {
  if (!request.email) return;
  const supabase = getSupabaseAdmin(env);
  const replyTo = supportReplyTo(env);

  await sendEmail(env, {
    to: request.email,
    from: noReplySender(env),
    replyTo,
    ...refundRequestReceivedEmail({
      requestId: request.id,
      orderId: request.purchase_id || null,
      contact: replyTo,
    }),
  });

  await supabase
    .from('refund_requests')
    .update({ acknowledged_at: new Date().toISOString() })
    .eq('id', request.id);
}
