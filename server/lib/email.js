const RESEND_API_URL = 'https://api.resend.com/emails';

/**
 * Thin wrapper around the Resend REST API (plain `fetch`, so it works
 * identically from the local Node server and Cloudflare Pages Functions).
 * Missing RESEND_API_KEY degrades to a no-op instead of throwing, so local
 * dev and preview deploys without email configured keep working.
 */
export async function sendEmail(env, { to, subject, html, text, from, replyTo }) {
  if (!env.RESEND_API_KEY) {
    console.warn(`[email] RESEND_API_KEY not set — skipping "${subject}" to ${to}`);
    return { skipped: true };
  }

  const res = await fetch(RESEND_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: from || env.EMAIL_FROM || 'EditGenlx <onboarding@resend.dev>',
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Resend request failed (${res.status}): ${body}`);
  }

  return res.json();
}

export function adminNotificationRecipients(env) {
  return String(env.ADMIN_EMAILS || '')
    .split(',')
    .map((addr) => addr.trim())
    .filter(Boolean);
}

/**
 * Sender for automated transactional mail — receipts, download links and the
 * like. Deliberately a no-reply address: these are machine-generated and go
 * out at all hours, so the address must not look like a staffed inbox.
 * Replies are still routed somewhere real via `supportReplyTo`.
 */
export function noReplySender(env) {
  return env.EMAIL_FROM_NOREPLY || 'EditGenlx <no-reply@editgenlx.com>';
}

/**
 * Where a customer's reply to a no-reply message should actually land. A
 * receipt that black-holes "you charged me twice" is worse than no receipt,
 * so every no-reply send pairs with this.
 */
export function supportReplyTo(env) {
  return env.EMAIL_REPLY_TO || adminNotificationRecipients(env)[0] || env.EMAIL_FROM || undefined;
}
