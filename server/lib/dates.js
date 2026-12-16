/**
 * Date formatting that keeps calendar dates on the day they were entered.
 *
 * `session_date`, `event_date`, and `occurred_on` are Postgres `date` columns,
 * so they arrive as bare 'YYYY-MM-DD'. `new Date('2026-09-10')` parses that as
 * *UTC* midnight, which is the previous evening anywhere west of Greenwich —
 * so a gallery dated 9/10 rendered as "Sep 9" for everyone in the US. Anything
 * with a time component is a real instant and is parsed normally.
 */

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Date-only strings become local midnight; everything else parses as usual. */
export function parseDateValue(value) {
  if (value instanceof Date) return value;
  if (typeof value === 'string') {
    const match = value.match(DATE_ONLY);
    if (match) {
      return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    }
  }
  return new Date(value);
}

/** Local 'YYYY-MM-DD' key for a Date — the inverse of parseDateValue. */
export function toDateKey(date) {
  const d = date instanceof Date ? date : parseDateValue(date);
  if (Number.isNaN(d.getTime())) return '';
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

export function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }, fallback = '—') {
  if (!value) return fallback;
  const date = parseDateValue(value);
  if (Number.isNaN(date.getTime())) return typeof value === 'string' ? value : fallback;
  return date.toLocaleDateString('en-US', options);
}

/** "Thursday, September 10, 2026" — used where the full date reassures. */
export function formatLongDate(value, fallback = '') {
  if (!value) return fallback;
  return formatDate(value, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }, fallback);
}

/** "7:00 PM" — for the timestamps where the time of day is the point
 *  (a launch moment, say), not just which day it landed on. */
export function formatTime(value, fallback = '') {
  if (!value) return fallback;
  const date = parseDateValue(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

/**
 * "6:30 PM" from a bare clock time — "18:30" from a time input, or
 * "18:30:00" as Postgres returns a `time` column. Plain string math: a game's
 * start time is wall-clock at the venue, so it must never pass through a Date
 * and pick up the viewer's time zone.
 */
export function formatClockTime(value, fallback = '') {
  const match = /^(\d{1,2}):(\d{2})/.exec(String(value || ''));
  if (!match) return fallback;
  const hours = Number(match[1]);
  if (hours > 23) return fallback;
  return `${hours % 12 || 12}:${match[2]} ${hours < 12 ? 'AM' : 'PM'}`;
}

/** Locale-default numeric form, e.g. "9/10/2026". */
export function formatNumericDate(value, fallback = '—') {
  if (!value) return fallback;
  const date = parseDateValue(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toLocaleDateString();
}
