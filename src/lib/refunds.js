export const REFUND_REASONS = [
  {
    code: "bundle_unused",
    label: "Unused credit bundle",
    section: "3.1",
    percent: 100,
    summary: "No credits from this bundle have been used — full refund to the original payment method.",
  },
  {
    code: "technical_error",
    label: "Technical error (bad file or link)",
    section: "2.2",
    percent: 100,
    summary:
      "Broken link, corrupted or wrong file, duplicate charge, or credits consumed by a failed download.",
  },
  {
    code: "booking_cancel_early",
    label: "Booking cancelled 24+ hours ahead",
    section: "4.1",
    percent: 100,
    summary:
      "Cancelled with more than 24 hours notice — full refund including any retainer, no questions asked.",
  },
  {
    code: "booking_late_notice",
    label: "Late cancel — travel not yet started",
    section: "4.2",
    percent: 80,
    summary: "Under 24 hours notice, but the photographer had not left yet.",
  },
  {
    code: "booking_late_travelling",
    label: "Late cancel — travel had commenced",
    section: "4.2",
    percent: 60,
    summary: "Under 24 hours notice, called after travel to the location began.",
  },
  {
    code: "booking_late_onsite",
    label: "Late cancel — photographer on-site",
    section: "4.2",
    percent: 40,
    summary:
      "Under 24 hours notice, called once the photographer had arrived. Also covers a no-show (Section 4.3).",
  },
  {
    code: "weather_closure",
    label: "Weather / facility closure",
    section: "5",
    percent: 100,
    summary:
      "Severe weather, facility closure, or another event outside either party’s control. Client may take a free reschedule instead.",
  },
  {
    code: "photographer_unable",
    label: "We could not perform",
    section: "5",
    percent: 100,
    summary:
      "Our illness, equipment failure, or emergency. Same choice as weather: full refund or a free reschedule.",
  },
  {
    code: "quality_dispute",
    label: "Photo quality dispute",
    section: "6",
    percent: 0,
    credits: 10,
    summary:
      "Upheld quality dispute — grants 10 universal download credits that never expire, rather than money back.",
  },
  {
    code: "goodwill",
    label: "Goodwill / discretionary",
    section: "—",
    percent: null,
    summary: "Outside the policy. Enter the amount you have decided on and note why.",
  },
  {
    code: "chargeback",
    label: "Chargeback / bank dispute",
    section: "8",
    percent: 100,
    summary: "The issuer pulled the funds. Record it so the books and entitlements match reality.",
  },
  {
    code: "other",
    label: "Other",
    section: "—",
    percent: null,
    summary: "Anything the list above does not cover.",
  },
];
export const REFUND_REASONS_BY_CODE = Object.fromEntries(REFUND_REASONS.map((e) => [e.code, e]));
export const REFUND_METHODS = [
  {
    value: "stripe",
    label: "Stripe (original card)",
    offline: false,
    referenceLabel: "Stripe refund ID",
  },
  {
    value: "cash",
    label: "Cash",
    offline: true,
    referenceLabel: "Receipt number",
  },
  {
    value: "check",
    label: "Check",
    offline: true,
    referenceLabel: "Check number",
  },
  {
    value: "venmo",
    label: "Venmo",
    offline: true,
    referenceLabel: "Venmo handle / note",
  },
  {
    value: "zelle",
    label: "Zelle",
    offline: true,
    referenceLabel: "Zelle confirmation",
  },
  {
    value: "paypal",
    label: "PayPal",
    offline: true,
    referenceLabel: "PayPal transaction ID",
  },
  {
    value: "bank_transfer",
    label: "Bank transfer",
    offline: true,
    referenceLabel: "Transfer reference",
  },
  {
    value: "credits",
    label: "Account credits (no cash)",
    offline: true,
    referenceLabel: "Note",
  },
  {
    value: "other",
    label: "Other",
    offline: true,
    referenceLabel: "Reference",
  },
];
export const REFUND_METHODS_BY_VALUE = Object.fromEntries(REFUND_METHODS.map((e) => [e.value, e]));
export const OFFLINE_PAYMENT_METHODS = [
  {
    value: "cash",
    label: "Cash",
  },
  {
    value: "check",
    label: "Check",
  },
  {
    value: "venmo",
    label: "Venmo",
  },
  {
    value: "zelle",
    label: "Zelle",
  },
  {
    value: "paypal",
    label: "PayPal",
  },
  {
    value: "bank_transfer",
    label: "Bank transfer",
  },
  {
    value: "other",
    label: "Other",
  },
];
export const REFUND_REQUEST_STATUSES = ["open", "reviewing", "approved", "declined", "resolved"];
export function isOfflineMethod(e) {
  return !!REFUND_METHODS_BY_VALUE[e]?.offline;
}
export function refundReasonLabel(e) {
  return REFUND_METHODS_BY_VALUE[e]?.label || e || "—";
}
export function refundMethodLabel(e) {
  return REFUND_REASONS_BY_CODE[e]?.label || e || "—";
}
export function refundableCents(e) {
  if (!e) return 0;
  let t = e.amount_total || 0;
  return Math.max(t - (e.refunded_amount_cents || 0), 0);
}
export function suggestedRefund(e, n) {
  let r = REFUND_REASONS_BY_CODE[n],
    i = refundableCents(e);
  if (!r)
    return {
      amountCents: i,
      credits: 0,
      note: "",
    };
  let a = r.credits || 0;
  return {
    amountCents: r.percent === null ? i : Math.min(Math.round((e?.amount_total || 0) * (r.percent / 100)), i),
    credits: a,
    note: r.section === "—" ? r.label : `${r.label} (Refund Policy §${r.section})`,
  };
}
export function paymentMethodOf(e) {
  return e
    ? e.payment_method && e.payment_method !== "stripe"
      ? e.payment_method
      : e.stripe_payment_intent
        ? "stripe"
        : "cash"
    : "stripe";
}
