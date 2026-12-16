/**
 * Online payments through Stripe. Off unless PAYMENTS_ENABLED=true, and checked
 * on the server so a stale tab or a direct POST can't start a payment.
 * The browser reads the same variable at build time (src/lib/features.js).
 */
export function paymentsEnabled(env) {
  return String(env.PAYMENTS_ENABLED || '').trim().toLowerCase() === 'true';
}

/**
 * New bookings are closed while BOOKINGS_PAUSED=true. Checked on the server too,
 * so a stale tab can't book. Paying for a booking that already exists still works.
 */
export function bookingsPaused(env) {
  return String(env.BOOKINGS_PAUSED || '').trim().toLowerCase() === 'true';
}

export function bookingsPausedError() {
  const err = new Error('Booking is temporarily unavailable. Please check back soon.');
  err.status = 503;
  err.code = 'bookings_paused';
  return err;
}
