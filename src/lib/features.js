// Same variable the server reads, baked in at build time (see envPrefix in vite.config.js).
// Off: every Buy / Pay button is hidden and /booking sends a request instead of taking payment.
export const PAYMENTS_ENABLED =
  String(import.meta.env.PAYMENTS_ENABLED || "")
    .trim()
    .toLowerCase() === "true";

// Download credits in the UI (balances, bundle storefront, booking add-on). Off hides them only.
export const CREDITS_ENABLED = true;

// On: /booking shows a "temporarily unavailable" notice. The server refuses new bookings as well.
export const BOOKINGS_PAUSED =
  String(import.meta.env.BOOKINGS_PAUSED || "")
    .trim()
    .toLowerCase() === "true";
