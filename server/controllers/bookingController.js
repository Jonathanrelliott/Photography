import { getSupabaseAdmin } from '../config/supabase.js';
import { adminNotificationRecipients, noReplySender, sendEmail, supportReplyTo } from '../lib/email.js';
import { adminNoticeEmail, bookingReceivedEmail, bookingReplyEmail } from '../lib/emailTemplates.js';
import { isDateAvailable } from './availabilityController.js';
import { bookingsPaused, bookingsPausedError } from '../lib/features.js';
import { isInServiceArea, OUTSIDE_SERVICE_AREA } from '../lib/serviceArea.js';
import { listLivePackages } from '../lib/livePackages.js';
import { formatClockTime } from '../lib/dates.js';

async function notifyNewBooking(env, booking) {
  const admins = adminNotificationRecipients(env);
  const rows = [
    ['Package', booking.package],
    ['Name', booking.client_name],
    ['Email', booking.client_email],
    ['Phone', booking.client_phone],
    ['Event type', booking.event_type],
    ['Event date', booking.event_date],
    ['Game starts', formatClockTime(booking.event_time)],
    ['Location', booking.location],
    ['Message', booking.message],
  ].filter(([, value]) => value);

  const replyTo = supportReplyTo(env);
  const tasks = [];

  if (admins.length) {
    tasks.push(sendEmail(env, {
      to: admins,
      from: noReplySender(env),
      // Replying to the alert reaches the client directly.
      replyTo: booking.client_email,
      ...adminNoticeEmail({
        subject: `New booking request — ${booking.client_name}`,
        eyebrowText: 'Booking',
        title: 'New booking request',
        rows,
        ctaLabel: 'Open bookings',
        ctaHref: `${String(env.SITE_URL || 'https://editgenlx.com').replace(/\/$/, '')}/admin`,
        contact: replyTo,
      }),
    }));
  }

  tasks.push(sendEmail(env, {
    to: booking.client_email,
    from: noReplySender(env),
    replyTo,
    ...bookingReceivedEmail({ name: booking.client_name, rows, contact: replyTo }),
  }));

  await Promise.all(tasks);
}

export async function createBooking(env, payload) {
  if (bookingsPaused(env)) throw bookingsPausedError();

  const clientName = (payload.client_name || payload.name || '').trim();
  const clientEmail = (payload.client_email || payload.email || '').trim();

  if (!clientName || !clientEmail) {
    const err = new Error('Name and email are required');
    err.status = 400;
    throw err;
  }

  // Where the event is, not where the client lives. See lib/serviceArea.js.
  const eventZip = String(payload.event_zip || payload.eventZip || '').trim();
  if (!isInServiceArea(eventZip)) {
    const err = new Error(
      /^\d{5}$/.test(eventZip)
        ? OUTSIDE_SERVICE_AREA
        : 'Enter the 5-digit ZIP code where the event takes place.'
    );
    err.status = 400;
    err.code = 'outside_service_area';
    throw err;
  }

  const eventDate = payload.event_date || payload.eventDate || null;
  // "HH:MM" from the time input. Anything else is dropped rather than
  // rejected — a start time helps, but it shouldn't cost anyone the booking.
  const rawTime = String(payload.event_time || payload.eventTime || '').trim();
  const eventTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(rawTime) ? rawTime : null;

  // The calendar already greys these out, but the date could have been taken
  // between page load and submit — or the form posted to directly.
  if (eventDate && !(await isDateAvailable(env, eventDate))) {
    const err = new Error('That date is no longer available. Please pick another from the calendar.');
    err.status = 409;
    throw err;
  }

  // Resolve the package against the live list so the price on the booking is
  // ours, never a number the client posted.
  const selected = (await listLivePackages(env)).find(
    (pkg) => pkg.key === payload.package_key || pkg.name === payload.package
  ) || null;

  const supabase = getSupabaseAdmin(env);
  const row = {
    package: selected?.name || payload.package || null,
    package_key: selected?.key || null,
    amount_cents: selected?.priceCents ?? null,
    client_name: clientName,
    client_email: clientEmail.toLowerCase(),
    client_phone: payload.client_phone || payload.phone || null,
    event_type: payload.event_type || payload.eventType || null,
    event_date: eventDate,
    // Kept in the location text so it shows everywhere a booking does.
    location: [String(payload.location || '').trim(), `WI ${eventZip}`].filter(Boolean).join(', '),
    message: payload.message || null,
    // Only sent when there is one, so a booking without a time never
    // depends on migration 036 having run.
    ...(eventTime ? { event_time: eventTime } : {}),
  };

  let { data, error } = await supabase.from('bookings').insert(row).select().single();

  // Deployed ahead of migration 036: the column isn't there yet. Keep the
  // booking and carry the start time in the message instead of failing it.
  if (error && eventTime && /event_time/.test(error.message || '')) {
    console.warn('[bookings] event_time column missing — run supabase/migrations/036_booking_event_time.sql');
    const fallbackRow = { ...row };
    delete fallbackRow.event_time;
    fallbackRow.message = [`Game starts: ${formatClockTime(eventTime)}`, row.message].filter(Boolean).join('\n\n');
    ({ data, error } = await supabase.from('bookings').insert(fallbackRow).select().single());
  }
  if (error) throw new Error(error.message);

  try {
    await notifyNewBooking(env, data);
  } catch (err) {
    console.error('[bookings] Failed to send booking emails:', err.message);
  }

  return data;
}

export async function listBookings(env) {
  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function updateBookingStatus(env, id, status) {
  if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
    const err = new Error('Invalid status');
    err.status = 400;
    throw err;
  }

  const supabase = getSupabaseAdmin(env);
  const { data, error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      const err = new Error('Booking not found');
      err.status = 404;
      throw err;
    }
    throw new Error(error.message);
  }
  return data;
}

export async function replyToBooking(env, id, message) {
  const trimmed = (message || '').trim();
  if (!trimmed) {
    const err = new Error('Reply message is required');
    err.status = 400;
    throw err;
  }

  const supabase = getSupabaseAdmin(env);
  const { data: booking, error: fetchError } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (fetchError) throw new Error(fetchError.message);
  if (!booking) {
    const err = new Error('Booking not found');
    err.status = 404;
    throw err;
  }

  const reply = { message: trimmed, created_at: new Date().toISOString() };
  const replies = [...(booking.replies || []), reply];

  const { data, error } = await supabase
    .from('bookings')
    .update({ replies })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);

  const admins = adminNotificationRecipients(env);
  const replyTo = admins[0] || env.EMAIL_FROM;
  await sendEmail(env, {
    to: booking.client_email,
    replyTo,
    ...bookingReplyEmail({ message: trimmed, contact: replyTo }),
  });

  return data;
}

export async function deleteBooking(env, id) {
  const supabase = getSupabaseAdmin(env);
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) throw new Error(error.message);
  return { ok: true };
}
