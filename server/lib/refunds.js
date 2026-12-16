/**
 * The Refund & Cancellation Policy (published at /refund-policy), expressed as
 * data so the admin dashboard and the API agree on what each situation is
 * worth. The page and the payout are generated from the same table — changing
 * a percentage here changes both, and neither can drift from the other.
 */

/** Credits granted for an upheld photo-quality dispute (policy Section 6). */
export const QUALITY_DISPUTE_CREDITS = 10;

/**
 * `percent` is what the policy entitles the client to, as a share of the
 * amount they actually paid. `null` means the policy has no fixed number and
 * the amount is a judgement call — the form starts at the full amount and the
 * admin types the figure they've decided on.
 */
export const REFUND_REASONS = [
    {
        code: 'bundle_unused',
        label: 'Unused credit bundle',
        section: '3.1',
        percent: 100,
        summary: 'No credits from this bundle have been used — full refund to the original payment method.',
    },
    {
        code: 'technical_error',
        label: 'Technical error (bad file or link)',
        section: '2.2',
        percent: 100,
        summary: 'Broken link, corrupted or wrong file, duplicate charge, or credits consumed by a failed download.',
    },
    {
        code: 'booking_cancel_early',
        label: 'Booking cancelled 24+ hours ahead',
        section: '4.1',
        percent: 100,
        summary: 'Cancelled with more than 24 hours notice — full refund including any retainer, no questions asked.',
    },
    {
        code: 'booking_late_notice',
        label: 'Late cancel — travel not yet started',
        section: '4.2',
        percent: 80,
        summary: 'Under 24 hours notice, but the photographer had not left yet.',
    },
    {
        code: 'booking_late_travelling',
        label: 'Late cancel — travel had commenced',
        section: '4.2',
        percent: 60,
        summary: 'Under 24 hours notice, called after travel to the location began.',
    },
    {
        code: 'booking_late_onsite',
        label: 'Late cancel — photographer on-site',
        section: '4.2',
        percent: 40,
        summary: 'Under 24 hours notice, called once the photographer had arrived. Also covers a no-show (Section 4.3).',
    },
    {
        code: 'weather_closure',
        label: 'Weather / facility closure',
        section: '5',
        percent: 100,
        summary: 'Severe weather, facility closure, or another event outside either party’s control. Client may take a free reschedule instead.',
    },
    {
        code: 'photographer_unable',
        label: 'We could not perform',
        section: '5',
        percent: 100,
        summary: 'Our illness, equipment failure, or emergency. Same choice as weather: full refund or a free reschedule.',
    },
    {
        code: 'quality_dispute',
        label: 'Photo quality dispute',
        section: '6',
        percent: 0,
        credits: QUALITY_DISPUTE_CREDITS,
        summary: `Upheld quality dispute — grants ${QUALITY_DISPUTE_CREDITS} universal download credits that never expire, rather than money back.`,
    },
    {
        code: 'goodwill',
        label: 'Goodwill / discretionary',
        section: '—',
        percent: null,
        summary: 'Outside the policy. Enter the amount you have decided on and note why.',
    },
    {
        code: 'chargeback',
        label: 'Chargeback / bank dispute',
        section: '8',
        percent: 100,
        summary: 'The issuer pulled the funds. Record it so the books and entitlements match reality.',
    },
    {
        code: 'other',
        label: 'Other',
        section: '—',
        percent: null,
        summary: 'Anything the list above does not cover.',
    },
];

export const REFUND_REASON_MAP = Object.fromEntries(REFUND_REASONS.map((r) => [r.code, r]));

/**
 * How the money went back. `stripe` reverses the original charge through the
 * API; everything else is money handed over off-platform and only recorded
 * here, which is why each carries a reference field (receipt number, check
 * number, transfer id) as its paper trail.
 */
export const REFUND_METHODS = [
    { value: 'stripe', label: 'Stripe (original card)', offline: false, referenceLabel: 'Stripe refund ID' },
    { value: 'cash', label: 'Cash', offline: true, referenceLabel: 'Receipt number' },
    { value: 'check', label: 'Check', offline: true, referenceLabel: 'Check number' },
    { value: 'venmo', label: 'Venmo', offline: true, referenceLabel: 'Venmo handle / note' },
    { value: 'zelle', label: 'Zelle', offline: true, referenceLabel: 'Zelle confirmation' },
    { value: 'paypal', label: 'PayPal', offline: true, referenceLabel: 'PayPal transaction ID' },
    { value: 'bank_transfer', label: 'Bank transfer', offline: true, referenceLabel: 'Transfer reference' },
    { value: 'credits', label: 'Account credits (no cash)', offline: true, referenceLabel: 'Note' },
    { value: 'other', label: 'Other', offline: true, referenceLabel: 'Reference' },
];

export const REFUND_METHOD_MAP = Object.fromEntries(REFUND_METHODS.map((m) => [m.value, m]));

/** Payment methods a sale can be taken in — the mirror image of the above. */
export const PAYMENT_METHODS = [
    { value: 'cash', label: 'Cash' },
    { value: 'check', label: 'Check' },
    { value: 'venmo', label: 'Venmo' },
    { value: 'zelle', label: 'Zelle' },
    { value: 'paypal', label: 'PayPal' },
    { value: 'bank_transfer', label: 'Bank transfer' },
    { value: 'other', label: 'Other' },
];

export const REFUND_REQUEST_STATUSES = ['open', 'reviewing', 'approved', 'declined', 'resolved'];

export function isOfflineMethod(method) {
    return !!REFUND_METHOD_MAP[method]?.offline;
}

export function methodLabel(method) {
    return REFUND_METHOD_MAP[method]?.label || method || '—';
}

export function reasonLabel(code) {
    return REFUND_REASON_MAP[code]?.label || code || '—';
}

/** What is still refundable on a purchase, in cents. */
export function refundableCents(purchase) {
    if (!purchase) return 0;
    const total = purchase.amount_total || 0;
    return Math.max(total - (purchase.refunded_amount_cents || 0), 0);
}

/**
 * What the policy says this situation is worth on this purchase. The admin can
 * always override the number before issuing — this only pre-fills the form so
 * the common case is one click rather than mental arithmetic.
 */
export function suggestRefund(purchase, reasonCode) {
    const reason = REFUND_REASON_MAP[reasonCode];
    const remaining = refundableCents(purchase);

    if (!reason) return { amountCents: remaining, credits: 0, note: '' };

    const credits = reason.credits || 0;
    // A null percent means the policy sets no figure; start at the full
    // remaining amount so the admin edits down rather than up from zero.
    const amountCents = reason.percent === null
        ? remaining
        : Math.min(Math.round((purchase?.amount_total || 0) * (reason.percent / 100)), remaining);

    return {
        amountCents,
        credits,
        note: reason.section === '—'
            ? reason.label
            : `${reason.label} (Refund Policy §${reason.section})`,
    };
}

/** Default method for a purchase: reverse a card charge, hand cash back as cash. */
export function defaultRefundMethod(purchase) {
    if (!purchase) return 'stripe';
    if (purchase.payment_method && purchase.payment_method !== 'stripe') return purchase.payment_method;
    return purchase.stripe_payment_intent ? 'stripe' : 'cash';
}
