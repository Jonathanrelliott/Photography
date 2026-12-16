import { getSupabaseAdmin } from '../config/supabase.js';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function badRequest(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function assertDate(value, label = 'date') {
  const date = String(value || '');
  if (!DATE_RE.test(date)) throw badRequest(`${label} must be YYYY-MM-DD`);
  return date;
}

/**
 * A day is bookable unless the photographer blocked it or a confirmed booking
 * already holds it — an empty table means a fully open calendar.
 *
 * `reason` is deliberately never returned: the public form only needs to know
 * a day is taken, not that it's a family holiday.
 */
export async function listAvailability(env, { from, to } = {}) {
  const supabase = getSupabaseAdmin(env);
  const start = assertDate(from, 'from');
  const end = assertDate(to, 'to');
  if (end < start) throw badRequest('`to` must be on or after `from`');

  const [{ data: blocks, error: blocksError }, { data: bookings, error: bookingsError }] = await Promise.all([
    supabase
      .from('availability_blocks')
      .select('block_date')
      .gte('block_date', start)
      .lte('block_date', end),
    supabase
      .from('bookings')
      .select('event_date')
      .in('status', ['confirmed', 'completed'])
      .not('event_date', 'is', null)
      .gte('event_date', start)
      .lte('event_date', end),
  ]);

  if (blocksError) throw new Error(blocksError.message);
  if (bookingsError) throw new Error(bookingsError.message);

  return {
    from: start,
    to: end,
    blocked: [...new Set((blocks || []).map((row) => row.block_date))].sort(),
    booked: [...new Set((bookings || []).map((row) => row.event_date))].sort(),
  };
}

/** True when a date is still open — the server-side guard behind the picker. */
export async function isDateAvailable(env, date) {
  if (!date) return true;
  const day = assertDate(date, 'event_date');
  const { blocked, booked } = await listAvailability(env, { from: day, to: day });
  return !blocked.length && !booked.length;
}

export async function blockDate(env, { date, reason = null, userId = null }) {
  const supabase = getSupabaseAdmin(env);
  const day = assertDate(date);

  const { data, error } = await supabase
    .from('availability_blocks')
    .insert({ block_date: day, reason, created_by: userId })
    .select('id, block_date, reason')
    .single();

  if (error) {
    // Already blocked — treat as success so a double-tap in the calendar
    // isn't an error the admin has to read.
    if (error.code === '23505') return { block_date: day, alreadyBlocked: true };
    throw new Error(error.message);
  }
  return data;
}

export async function unblockDate(env, date) {
  const supabase = getSupabaseAdmin(env);
  const day = assertDate(date);
  const { error } = await supabase.from('availability_blocks').delete().eq('block_date', day);
  if (error) throw new Error(error.message);
  return { ok: true, block_date: day };
}
