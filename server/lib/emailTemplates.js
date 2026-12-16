/**
 * Transactional email, in the design from EmailTemplate/.
 *
 * Every outgoing message is described once, as a list of blocks — an eyebrow,
 * a heading, a button, a code box — and rendered twice from that one list: to
 * the table-based HTML the designs use, and to the plain-text alternative that
 * goes alongside it. Before this, each send site kept its own `html` and its
 * own `text` string by hand, and the two had already started saying different
 * things. A block can't drift from itself.
 *
 * The HTML is deliberately old-fashioned: nested tables, inline styles, a VML
 * fallback on every button, no external stylesheet. That is what renders the
 * same in Outlook, Gmail, and Apple Mail, and it is why nothing in here reads
 * like the React side of the codebase. Keep it that way.
 *
 * Everything user-supplied is escaped. The only markup a caller can use is
 * `**bold**` and `[label](https://…)` inside a paragraph, both applied after
 * escaping — enough to bold a price or link an account page without opening
 * the door to raw HTML from a booking form.
 *
 * `node scripts/email-preview.js` renders every template with sample data
 * into EmailTemplate/rendered/, so a change here can be eyeballed next to the
 * original designs.
 */

const SITE_URL = 'https://editgenlx.com';
const BRAND = 'EditGenlx';
const LOGO_URL = `${SITE_URL}/logo.png`;

const FONT = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

const C = {
  ink: '#0f172a',
  body: '#334155',
  muted: '#64748b',
  faint: '#94a3b8',
  rule: '#e2e8f0',
  panel: '#f8fafc',
  page: '#f1f5f9',
  brand: '#6cc255',
  brandInk: '#3f8f2b',
  brandHalo: '#dcefd6',
  onBrand: '#020617',
};

/* ------------------------------------------------------------------ escaping */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

/**
 * Escape, then allow two bits of inline markup: `**x**` for <strong> and
 * `[label](https://…)` for a link. Newlines become <br>. Links are matched
 * after escaping, so an href can only ever be what a template author typed —
 * a customer's booking message can't smuggle one in.
 */
function rich(text) {
  return esc(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, `<a href="$2" style="color:${C.brandInk};font-weight:600;text-decoration:underline;">$1</a>`)
    .replace(/\n/g, '<br>');
}

/** The plain-text twin of `rich`: bold loses its asterisks, a link becomes "label (url)". */
function plain(text) {
  return String(text ?? '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1 ($2)');
}

/* -------------------------------------------------------------------- blocks */

const p = (size, lh, color, margin, html) =>
  `<p style="margin:${margin};font-family:${FONT};font-size:${size}px;line-height:${lh}px;color:${color};">${html}</p>`;

/** Small green all-caps label above the heading. */
export const eyebrow = (text) => ({
  html: `<div style="margin:0 0 10px;font-family:${FONT};font-size:12px;line-height:16px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${C.brandInk};">${esc(text)}</div>`,
  text: String(text).toUpperCase(),
});

export const heading = (text) => ({
  html: `<h1 style="margin:0 0 16px;font-family:${FONT};font-size:26px;line-height:32px;font-weight:800;letter-spacing:-0.01em;color:${C.ink};">${esc(text)}</h1>`,
  text: String(text),
});

/** The first, larger paragraph under the heading. */
export const lead = (text) => ({
  html: p(16, 26, C.body, '0 0 16px', rich(text)),
  text: plain(text),
});

export const paragraph = (text) => ({
  html: p(14, 22, C.body, '0 0 16px', rich(text)),
  text: plain(text),
});

/** 12px grey — legal-ish notes, "didn't ask for this?", references. */
export const muted = (text) => ({
  html: p(12, 18, C.muted, '0 0 10px', rich(text)),
  text: plain(text),
});

export const divider = () => ({
  html: `<div style="height:1px;background:${C.rule};margin:24px 0;line-height:1px;font-size:1px;">&nbsp;</div>`,
  text: '—',
});

/**
 * The green call-to-action. The VML block is what Outlook draws instead of
 * the <a>, since it ignores padding and border-radius on links.
 */
export const button = ({ label, href }) => ({
  html: `<table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin:8px 0 8px;">
  <tr>
    <td align="center" bgcolor="${C.brand}" style="border-radius:8px;background:${C.brand};">
      <!--[if mso]>
      <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${esc(href)}" style="height:46px;v-text-anchor:middle;width:240px;" arcsize="18%" stroke="f" fillcolor="${C.brand}">
        <w:anchorlock/>
        <center style="color:${C.onBrand};font-family:${FONT};font-size:15px;font-weight:700;">${esc(label)}</center>
      </v:roundrect>
      <![endif]-->
      <!--[if !mso]><!-->
      <a href="${esc(href)}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:15px;font-weight:700;line-height:18px;color:${C.onBrand};text-decoration:none;border-radius:8px;background:${C.brand};">${esc(label)}</a>
      <!--<![endif]-->
    </td>
  </tr>
</table>`,
  text: `${label}: ${href}`,
});

/** "If the button doesn't work…" — every button gets one of these below the fold. */
export const linkFallback = (href) => ({
  html: p(12, 18, C.muted, '0 0 10px', `If the button doesn't work, paste this into your browser:<br><a href="${esc(href)}" style="color:${C.brandInk};word-break:break-all;">${esc(href)}</a>`),
  text: `If the button doesn't work, paste this into your browser: ${href}`,
});

/** A one-time code in a grey panel: 2FA codes, gallery PINs. */
export const codeBox = ({ code, note }) => ({
  html: `<table role="presentation" border="0" cellspacing="0" cellpadding="0" width="100%" style="margin:20px 0;">
  <tr>
    <td align="center" bgcolor="${C.panel}" style="background:${C.panel};border:1px solid ${C.rule};border-radius:10px;padding:22px 16px;">
      <div class="code" style="font-family:${MONO};font-size:34px;font-weight:700;letter-spacing:0.35em;line-height:1;color:${C.ink};padding-left:0.35em;">${esc(code)}</div>
      ${note ? `<div style="font-family:${FONT};font-size:12px;color:${C.muted};margin-top:12px;">${esc(note)}</div>` : ''}
    </td>
  </tr>
</table>`,
  text: note ? `${code}\n(${note})` : String(code),
});

/** A single big figure with a label — the delivery-estimate date. */
export const statBox = ({ label, value }) => ({
  html: `<table role="presentation" border="0" cellspacing="0" cellpadding="0" width="100%" style="margin:4px 0 0;">
  <tr>
    <td align="center" bgcolor="${C.panel}" style="background:${C.panel};border:1px solid ${C.rule};border-radius:10px;padding:18px 16px;">
      <div style="font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${C.muted};">${esc(label)}</div>
      <div style="font-family:${FONT};font-size:28px;font-weight:800;letter-spacing:-0.01em;color:${C.ink};margin-top:6px;">${esc(value)}</div>
    </td>
  </tr>
</table>`,
  text: `${label}: ${value}`,
});

/**
 * A three-up progress row. `state` is 'done' (green tick), 'active' (green
 * number with a halo), or 'todo' (grey). Stacks vertically on phones.
 */
export const steps = (items) => ({
  html: `<table role="presentation" border="0" cellspacing="0" cellpadding="0" width="100%" style="margin:20px 0 24px;">
  <tr>
${items
  .map((step, i) => {
    const done = step.state === 'done';
    const active = step.state === 'active';
    const bg = done || active ? C.brand : C.rule;
    const fg = done || active ? C.onBrand : C.muted;
    const halo = active ? `outline:3px solid ${C.brandHalo};` : '';
    const labelColor = done || active ? C.ink : C.muted;
    return `    <td class="stack" width="${Math.floor(100 / items.length)}%" align="center" valign="top" style="padding:0 6px;">
      <table role="presentation" border="0" cellspacing="0" cellpadding="0" width="100%">
        <tr><td align="center" style="padding-bottom:10px;"><div style="display:inline-block;width:34px;height:34px;line-height:34px;border-radius:17px;background:${bg};color:${fg};font-family:${FONT};font-size:14px;font-weight:800;text-align:center;${halo}">${done ? '&#10003;' : i + 1}</div></td></tr>
        <tr><td align="center" style="font-family:${FONT};font-size:13px;font-weight:${active ? 800 : 600};color:${labelColor};">${esc(step.label)}</td></tr>
        ${step.sub ? `<tr><td align="center" style="font-family:${FONT};font-size:12px;color:${C.muted};padding-top:2px;">${esc(step.sub)}</td></tr>` : ''}
      </table>
    </td>`;
  })
  .join('\n')}
  </tr>
</table>`,
  text: items.map((s, i) => `${s.state === 'done' ? '[x]' : `[${i + 1}]`} ${s.label}${s.sub ? ` — ${s.sub}` : ''}`).join('\n'),
});

/** A note from the photographer: green left rule, optional signature. */
export const quote = ({ text, signature }) => ({
  html: `<table role="presentation" border="0" cellspacing="0" cellpadding="0" width="100%" style="margin:20px 0;">
  <tr>
    <td style="border-left:3px solid ${C.brand};padding:4px 0 4px 18px;font-family:${FONT};font-size:16px;line-height:26px;color:${C.ink};">
      ${rich(text)}
      ${signature ? `<div style="font-size:13px;color:${C.muted};margin-top:10px;">&mdash; ${esc(signature)}</div>` : ''}
    </td>
  </tr>
</table>`,
  text: `"${plain(text)}"${signature ? `\n— ${signature}` : ''}`,
});

/**
 * Label/value rows: order reference, paid date, "signed in as". `sub` is a
 * second, quieter line under the value; `href` turns the value into a link.
 */
export const keyValue = (rows) => ({
  html: `<table role="presentation" border="0" cellspacing="0" cellpadding="0" width="100%" style="margin:16px 0;">
${rows
  .map((row, i) => {
    const last = i === rows.length - 1;
    const border = last ? 'border-bottom:0;' : `border-bottom:1px solid ${C.rule};`;
    const value = row.mono
      ? `<span style="font-family:${MONO};font-weight:500;">${esc(row.value)}</span>`
      : row.href
        ? `<a href="${esc(row.href)}" style="color:${C.brandInk};font-weight:600;text-decoration:underline;">${esc(row.value)}</a>`
        : rich(row.value);
    const sub = row.sub ? `<div style="font-weight:400;color:${C.muted};font-size:13px;margin-top:2px;">${rich(row.sub)}</div>` : '';
    return `  <tr>
    <td style="padding:10px 0;font-family:${FONT};font-size:14px;color:${C.muted};${border}white-space:nowrap;vertical-align:top;">${esc(row.label)}</td>
    <td align="right" style="padding:10px 0 10px 16px;font-family:${FONT};font-size:14px;color:${C.ink};font-weight:600;${border}vertical-align:top;">${value}${sub}</td>
  </tr>`;
  })
  .join('\n')}
</table>`,
  text: rows.map((r) => `${r.label}: ${plain(r.value)}${r.sub ? ` (${plain(r.sub)})` : ''}`).join('\n'),
});

/**
 * The receipt body: line items, optional subtotal/discount rows, and a bold
 * total. Amounts arrive pre-formatted ("$35.00") so the caller decides the
 * currency rules, not the template.
 */
export const lineItems = ({ items, adjustments = [], total }) => {
  const cell = (extra) => `font-family:${FONT};font-size:14px;${extra}`;
  const itemRows = items
    .map(
      (item) => `  <tr>
    <td style="padding:12px 0;border-bottom:1px solid ${C.rule};${cell(`color:${C.ink};vertical-align:top;`)}">
      ${esc(item.label)}
      ${item.sub ? `<div style="font-size:12px;color:${C.muted};margin-top:2px;">${esc(item.sub)}</div>` : ''}
    </td>
    <td align="right" style="padding:12px 0 12px 16px;border-bottom:1px solid ${C.rule};${cell(`color:${C.ink};white-space:nowrap;vertical-align:top;`)}">${esc(item.amount)}</td>
  </tr>`
    )
    .join('\n');
  const adjRows = adjustments
    .map(
      (adj) => `  <tr>
    <td style="padding:6px 0 0;${cell(`color:${C.muted};font-weight:400;`)}">${esc(adj.label)}</td>
    <td align="right" style="padding:6px 0 0 16px;${cell(`color:${C.ink};font-weight:500;white-space:nowrap;`)}">${esc(adj.amount)}</td>
  </tr>`
    )
    .join('\n');
  return {
    html: `<table role="presentation" border="0" cellspacing="0" cellpadding="0" width="100%" style="margin:8px 0 20px;">
${itemRows}
${adjRows}
  <tr>
    <td style="padding:12px 0 0;font-family:${FONT};font-size:16px;color:${C.ink};font-weight:800;">${esc(total.label)}</td>
    <td align="right" style="padding:12px 0 0 16px;font-family:${FONT};font-size:18px;color:${C.ink};font-weight:800;white-space:nowrap;">${esc(total.amount)}</td>
  </tr>
</table>`,
    text: [
      ...items.map((i) => `${i.label}${i.sub ? ` (${i.sub})` : ''}  ${i.amount}`),
      ...adjustments.map((a) => `${a.label}  ${a.amount}`),
      `${total.label}  ${total.amount}`,
    ].join('\n'),
  };
};

/* --------------------------------------------------------------------- shell */

/**
 * Wraps rendered blocks in the header / card / footer frame.
 *
 * `contact` is the bare address shown in the footer. Callers pass whatever
 * `supportReplyTo(env)` resolves to; a display-name form like
 * "EditGenlx <x@y>" is reduced to the address, and no address means no line.
 */
function shell({ subject, preheader, bodyHtml, contact, automated }) {
  const address = bareAddress(contact);
  // Zero-width padding after the preheader keeps inbox previews from running
  // on into the header text.
  const pad = '&nbsp;&zwnj;'.repeat(40);

  return `<!DOCTYPE html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>${esc(subject)}</title>
  <!--[if mso]>
  <xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml>
  <style>td,th,p,a,div,span{font-family:Arial,sans-serif!important;}</style>
  <![endif]-->
  <style>
    :root { color-scheme: light; supported-color-schemes: light; }
    body { margin:0; padding:0; background:${C.page}; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
    table { border-collapse:collapse; mso-table-lspace:0; mso-table-rspace:0; }
    img { border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; display:block; }
    a[x-apple-data-detectors] { color:inherit!important; text-decoration:none!important; }
    @media only screen and (max-width: 620px) {
      .container { width:100%!important; }
      .card { padding:28px 22px!important; border-radius:10px!important; }
      .code { font-size:28px!important; letter-spacing:0.25em!important; }
      .stack { display:block!important; width:100%!important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:${C.page};">
  ${preheader ? `<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${esc(preheader)}${pad}</div>` : ''}

  <table role="presentation" border="0" cellspacing="0" cellpadding="0" width="100%" bgcolor="${C.page}" style="background:${C.page};">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" border="0" cellspacing="0" cellpadding="0" width="600" class="container" style="width:600px;max-width:600px;">

          <!-- header -->
          <tr>
            <td style="padding:0 4px 18px;">
              <table role="presentation" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="padding-right:10px;"><a href="${SITE_URL}" style="text-decoration:none;"><img src="${LOGO_URL}" width="32" height="32" alt="${BRAND}" style="width:32px;height:32px;border-radius:7px;"></a></td>
                  <td style="font-family:${FONT};font-size:17px;font-weight:800;letter-spacing:-0.01em;color:${C.ink};"><a href="${SITE_URL}" style="color:${C.ink};text-decoration:none;">${BRAND}</a></td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- card -->
          <tr>
            <td class="card" bgcolor="#ffffff" style="background:#ffffff;border-radius:12px;border-top:4px solid ${C.brand};padding:36px 40px 32px;">
${bodyHtml}
            </td>
          </tr>

          <!-- footer -->
          <tr>
            <td align="center" style="padding:24px 12px 0;font-family:${FONT};font-size:12px;line-height:18px;color:${C.faint};">
              ${automated ? `<div style="margin-bottom:8px;">This is an automated message from ${BRAND}.${address ? ' Reply to it and a person will read it.' : ''}</div>` : ''}
              <div>${BRAND} &middot; West Bend, WI${address ? ` &middot; <a href="mailto:${esc(address)}" style="color:${C.muted};text-decoration:underline;">${esc(address)}</a>` : ''}</div>
              <div style="margin-top:6px;"><a href="${SITE_URL}" style="color:${C.muted};text-decoration:underline;">editgenlx.com</a></div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function bareAddress(value) {
  const match = String(value || '').match(/<([^>]+)>/);
  const addr = (match ? match[1] : String(value || '')).trim();
  return addr.includes('@') ? addr : '';
}

/**
 * Render a message. Returns the fields `sendEmail` wants, so a caller can
 * spread it straight in: `sendEmail(env, { to, from, replyTo, ...renderEmail(…) })`.
 *
 * `automated` adds the "this is an automated message" footer line; leave it
 * off for mail a person actually wrote, like a booking reply.
 */
export function renderEmail({ subject, preheader, blocks, contact, automated = true }) {
  const parts = blocks.filter(Boolean);
  const bodyHtml = parts.map((b) => b.html).join('\n');
  const text = [
    ...parts.map((b) => b.text).filter((t) => t && t !== '—'),
    '',
    `${BRAND} · West Bend, WI · ${SITE_URL}`,
  ].join('\n\n');

  return {
    subject,
    html: shell({ subject, preheader, bodyHtml, contact, automated }),
    text,
  };
}

/* ------------------------------------------------------------ date helpers */

const fmtDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-US', { dateStyle: 'medium' }) : '';
const fmtDateTime = (value) =>
  value ? new Date(value).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '';

const firstName = (name, fallback = 'there') => (name ? String(name).trim().split(/\s+/)[0] : fallback);

/* ============================================================== templates */
/*
 * One function per message the site sends. Each takes plain data and returns
 * { subject, html, text }. Nothing in here touches the database or env; the
 * controller gathers the facts and this turns them into mail.
 */

/** EmailTemplate/2fa-code.html */
export function twoFactorCodeEmail({ code, ttlMinutes, contact }) {
  return renderEmail({
    subject: `${code} is your ${BRAND} verification code`,
    preheader: `Your code is ${code}. It expires in ${ttlMinutes} minutes.`,
    contact,
    blocks: [
      eyebrow('Two-factor sign-in'),
      heading('Your verification code'),
      lead('Enter this code on the sign-in screen to finish signing in.'),
      codeBox({ code, note: `Expires in ${ttlMinutes} minutes` }),
      paragraph("We'll never ask for this code by phone, text or email. Only type it into **editgenlx.com**."),
      divider(),
      muted("If you weren't signing in, someone may have your password. Change it and this code becomes useless."),
    ],
  });
}

/**
 * EmailTemplate/gallery-claim-auto.html — and its no-PIN sibling.
 *
 * With a live PIN the button carries `?pin=` so one tap claims the gallery,
 * and the PIN is printed underneath for the case where the page asks. With no
 * PIN (already claimed, or expired) it is a plain "your photos are ready".
 */
export function galleryReadyEmail({ title, galleryUrl, pin, pinExpiresAt, message, signature, contact }) {
  const claimUrl = pin ? `${galleryUrl}${galleryUrl.includes('?') ? '&' : '?'}pin=${encodeURIComponent(pin)}` : galleryUrl;
  return renderEmail({
    subject: `Your photos are ready — ${title}`,
    preheader: pin ? `${title} is ready — one tap to claim it.` : `${title} is ready to view.`,
    contact,
    blocks: [
      eyebrow('Your photos are ready'),
      heading(title),
      pin
        ? lead('Your gallery is live. One tap on the button below claims it as yours — the gallery gets linked to your account so you can favourite, share and download from anywhere.')
        : lead('Your gallery is live. Open it to browse, favourite, and download your photos.'),
      button({ label: pin ? 'Claim my gallery' : 'View your gallery', href: claimUrl }),
      pin ? paragraph("You'll be asked to sign in (or create a free account) first; the claim finishes automatically after that.") : null,
      message ? quote({ text: message, signature }) : null,
      pin
        ? codeBox({
            code: pin,
            note: `Only needed if the page asks${pinExpiresAt ? ` · valid until ${fmtDateTime(pinExpiresAt)}` : ''}`,
          })
        : null,
      pin ? paragraph("The link and PIN stop working once the gallery is claimed, so nobody else can take it. Please don't forward this email.") : null,
      divider(),
      linkFallback(claimUrl),
      pin ? muted("Link expired? Reply to this email and we'll issue a new one.") : muted('Questions? Just reply — this goes straight to a person.'),
    ],
  });
}

/** EmailTemplate/gallery-invite.html */
export function galleryInviteEmail({ title, galleryUrl, email, sharedBy, expiresAt, contact }) {
  return renderEmail({
    subject: `You've been invited to view "${title}"`,
    preheader: `${title} is ready to view — sign in with ${email} and it's yours.`,
    contact,
    blocks: [
      eyebrow('Gallery shared with you'),
      heading(title),
      lead(`**${sharedBy || BRAND}** shared access to the full gallery. It's linked to **${email}** — sign in with that address and the gallery is already yours. No code to enter.`),
      button({ label: 'Open the gallery', href: galleryUrl }),
      keyValue([
        { label: 'Access', value: 'Full gallery' },
        { label: 'Signed in as', value: email },
        ...(expiresAt ? [{ label: 'Available until', value: fmtDate(expiresAt) }] : []),
      ]),
      divider(),
      linkFallback(galleryUrl),
      muted(`Don't have an account yet? Sign up with **${email}** and the gallery will be waiting.`),
    ],
  });
}

/** EmailTemplate/gallery-note.html — a message from the photographer about a gallery. */
export function galleryNoteEmail({ title, galleryUrl, message, signature, contact }) {
  return renderEmail({
    subject: `A note about ${title}`,
    preheader: plain(message).split('\n')[0].slice(0, 140),
    contact,
    blocks: [
      eyebrow('A note from your photographer'),
      heading(title),
      quote({ text: message, signature }),
      button({ label: 'View the gallery', href: galleryUrl }),
      divider(),
      linkFallback(galleryUrl),
      muted('Questions? Just reply — this goes straight to a person.'),
    ],
  });
}

/** The pre-registration launch blast: "it's live, your early-bird price is locked in". */
export function galleryLiveEmail({ title, galleryUrl, contact }) {
  return renderEmail({
    subject: `It's live — ${title}`,
    preheader: `${title} is available now. Your early-bird price is locked in.`,
    contact,
    blocks: [
      eyebrow("It's live"),
      heading(title),
      lead('Thanks for registering early — your discounted full-gallery price is locked in. Open the gallery from this email and the price applies automatically.'),
      button({ label: 'View the gallery', href: galleryUrl }),
      paragraph('The early-bird price is tied to this link, so use it rather than searching for the gallery by name.'),
      divider(),
      linkFallback(galleryUrl),
      muted('Questions? Just reply — this goes straight to a person.'),
    ],
  });
}

/** EmailTemplate/eta.html — an editing-progress note with an estimated delivery date. */
export function deliveryEtaEmail({ name, title, frameCount, shotOn, estimatedOn, message, signature, preregisterUrl, contact }) {
  const eta = fmtDate(estimatedOn);
  return renderEmail({
    subject: `Your photos from ${title} — ready by ${eta}`,
    preheader: `Editing is underway. Estimated delivery ${eta}.`,
    contact,
    blocks: [
      eyebrow('Delivery estimate'),
      heading(`On it, ${firstName(name)}.`),
      lead(
        frameCount
          ? `**${frameCount}** frames from **${title}** are being edited right now. You'll get an email with the gallery link the moment it's live.`
          : `**${title}** is being edited right now. You'll get an email with the gallery link the moment it's live.`
      ),
      statBox({ label: 'Estimated delivery', value: eta }),
      steps([
        { label: 'Shot', sub: fmtDate(shotOn), state: 'done' },
        { label: 'Editing', sub: 'In progress', state: 'active' },
        { label: 'Gallery live', sub: `Est. ${eta}`, state: 'todo' },
      ]),
      message ? quote({ text: message, signature }) : null,
      preregisterUrl ? paragraph("Want the early-bird price on the full gallery? Pre-register now and it's locked in before launch.") : null,
      preregisterUrl ? button({ label: 'Pre-register for early-bird pricing', href: preregisterUrl }) : null,
      divider(),
      muted("Estimates are our best guess; if editing runs long we'll email you an updated date rather than leave you wondering."),
    ],
  });
}

/**
 * EmailTemplate/receipt.html, for every kind of purchase.
 *
 * `kind` decides the promise: photos and express orders have files behind the
 * button now; credits don't point at a photo yet; a package books a date and
 * the gallery comes later. The old receipt had three subject lines for this
 * reason and this keeps all of them.
 */
export function receiptEmail({
  name,
  kind,
  productName,
  itemLabel,
  itemSub,
  subtotal,
  discountLabel,
  discountAmount,
  total,
  link,
  orderId,
  paidAt,
  paymentMethod,
  expiresAt,
  windowHours,
  downloadBudget,
  spareNote,
  creditsGranted,
  creditedToBalance,
  contact,
}) {
  const isPackage = kind === 'package';
  const isCredits = kind === 'credits';
  const isExpress = kind === 'express';

  const subject = isPackage
    ? `Your ${BRAND} session is booked`
    : isCredits
      ? `Your ${BRAND} download credits are ready`
      : isExpress
        ? `Your ${BRAND} photos — download within ${windowHours} hours`
        : `Your ${BRAND} receipt & download link`;

  const cta = isPackage
    ? 'View your receipt'
    : isCredits
      ? creditedToBalance ? 'View your credits' : 'Choose your photos'
      : 'Download your photos';

  const afterButton = isPackage
    ? [paragraph("We'll be in touch to confirm the final details. Your gallery link will arrive after the shoot.")]
    : isCredits
      ? [
          paragraph(
            creditedToBalance
              ? `${creditsGranted} credit${creditsGranted === 1 ? ' has' : 's have'} been added to your account. Spend ${creditsGranted === 1 ? 'it' : 'them'} on any photo in any of your galleries — ${creditsGranted === 1 ? "it doesn't" : "they don't"} expire.`
              : 'Open the link above to pick which photos to spend your downloads on.'
          ),
          paragraph("We'll email your download link as soon as you choose your first photo."),
        ]
      : isExpress
        ? [
            paragraph(`**Save your files to your device before ${fmtDateTime(expiresAt)}.** This link stays live for ${windowHours} hours from payment.`),
            downloadBudget
              ? paragraph(`It also allows **${downloadBudget} download${downloadBudget === 1 ? '' : 's'}** in total, whichever runs out first. Buying while signed in gives you a longer window and unlimited re-downloads, at the same price.`)
              : null,
            paragraph("Once the window closes the link stops working. If you miss it, reply to this email and we'll help."),
          ]
        : [
            spareNote ? paragraph(spareNote) : null,
            paragraph('This link is permanent. Bookmark it or come back any time — no account needed.'),
          ];

  return renderEmail({
    subject,
    preheader: `Payment${total ? ` of ${total}` : ''} confirmed. Order ${orderId}.`,
    contact,
    blocks: [
      eyebrow(isPackage ? 'Session booked' : 'Payment confirmed'),
      heading(`Thanks, ${firstName(name)}!`),
      lead(total ? `Your payment of **${total}** went through. Here's your receipt.` : "Your payment went through. Here's your receipt."),
      lineItems({
        items: [{ label: itemLabel || productName || 'Purchase', sub: itemSub, amount: subtotal || total || '' }],
        adjustments: discountAmount ? [{ label: discountLabel || 'Discount', amount: `-${discountAmount}` }] : [],
        total: { label: 'Total paid', amount: total || '$0' },
      }),
      button({ label: cta, href: link }),
      ...afterButton,
      divider(),
      keyValue([
        { label: 'Order reference', value: orderId, mono: true },
        ...(paidAt ? [{ label: 'Paid', value: fmtDateTime(paidAt) }] : []),
        ...(paymentMethod ? [{ label: 'Payment method', value: paymentMethod }] : []),
      ]),
      linkFallback(link),
      muted("Keep this email — it's your proof of purchase. Something wrong? Reply and a person will sort it out."),
    ],
  });
}

/** Sent once, the first time a bundle's downloads are actually spent on a photo. */
export function downloadReadyEmail({ name, link, note, contact }) {
  return renderEmail({
    subject: `Your ${BRAND} downloads are ready`,
    preheader: 'Your full-resolution files are unlocked.',
    contact,
    blocks: [
      eyebrow('Downloads unlocked'),
      heading(`Your photos are ready, ${firstName(name)}.`),
      lead(note),
      button({ label: 'Download your photos', href: link }),
      paragraph("Anything else you unlock later shows up on the same page — we won't email you again for it."),
      divider(),
      linkFallback(link),
    ],
  });
}

/** Money (or credits) went back to a customer. */
export function refundEmail({ name, productName, amount, credits, creditsOnly, timing, reason, link, orderId, contact }) {
  return renderEmail({
    subject: creditsOnly
      ? `${credits} download credits added to your ${BRAND} account`
      : `Your ${BRAND} refund of ${amount}`,
    preheader: creditsOnly ? `${credits} credits added for ${productName}.` : `${amount} refunded for ${productName}.`,
    contact,
    blocks: [
      eyebrow(creditsOnly ? 'Credits added' : 'Refund issued'),
      heading(`Hi ${firstName(name)},`),
      lead(
        creditsOnly
          ? `We've added **${credits} universal download credit${credits === 1 ? '' : 's'}** to your account for **${productName}**.`
          : `We've refunded **${amount}** for **${productName}**.`
      ),
      credits > 0 && !creditsOnly ? paragraph(`We've also added ${credits} download credit${credits === 1 ? '' : 's'} to your account.`) : null,
      paragraph(timing),
      reason ? muted(`Reason on file: ${reason}`) : null,
      button({ label: 'View your order', href: link }),
      divider(),
      keyValue([{ label: 'Order reference', value: orderId, mono: true }]),
      linkFallback(link),
    ],
  });
}

/** Refund Policy §7 step 3: the acknowledgement. */
export function refundRequestReceivedEmail({ requestId, orderId, contact }) {
  return renderEmail({
    subject: 'We received your refund request',
    preheader: "We've logged it and will write back within 5 business days.",
    contact,
    blocks: [
      eyebrow('Refund request'),
      heading("We've got it."),
      lead("Thanks for getting in touch. We've logged your request and will review our delivery and payment records."),
      paragraph("We aim to reach a decision within 5 business days of having everything we need, and we'll write to you either way."),
      divider(),
      keyValue([
        ...(orderId ? [{ label: 'Order reference', value: orderId, mono: true }] : []),
        { label: 'Request reference', value: requestId, mono: true },
      ]),
    ],
  });
}

/** A reply typed by the admin on a refund request. Not "automated", so no robot footer. */
export function refundReplyEmail({ message, requestId, contact }) {
  return renderEmail({
    subject: `About your ${BRAND} refund request`,
    preheader: plain(message).split('\n')[0].slice(0, 140),
    contact,
    automated: false,
    blocks: [
      eyebrow('Refund request'),
      heading('About your refund request'),
      quote({ text: message }),
      divider(),
      keyValue([{ label: 'Request reference', value: requestId, mono: true }]),
      muted('Questions? Just reply — this goes straight to a person.'),
    ],
  });
}

/** Admin-triggered password reset. Same shape as EmailTemplate/signup-verify.html. */
export function passwordResetEmail({ link, contact }) {
  return renderEmail({
    subject: `Reset your ${BRAND} password`,
    preheader: 'Set a new password. The link expires in 1 hour.',
    contact,
    blocks: [
      eyebrow('Account'),
      heading('Reset your password'),
      lead(`Tap the button below to set a new password for your ${BRAND} account.`),
      button({ label: 'Set a new password', href: link }),
      paragraph("This link expires in **1 hour**. If it's timed out, ask for a fresh one from the sign-in page."),
      divider(),
      linkFallback(link),
      muted("Didn't ask for this? You can safely ignore this email — your password stays as it is."),
    ],
  });
}

/** EmailTemplate/signup-verify.html. `link` is the confirmation URL. */
export function signupVerifyEmail({ name, link, ttlMinutes = 60, contact }) {
  return renderEmail({
    subject: `Confirm your ${BRAND} email`,
    preheader: 'One tap to confirm your email and unlock your galleries.',
    contact,
    blocks: [
      eyebrow('Welcome'),
      heading(name ? `Hi ${firstName(name)}, let's confirm it's you.` : "Let's confirm it's you."),
      lead(`You just created an ${BRAND} account. Tap the button below to confirm this email address — it's how we'll send your galleries, download links and receipts.`),
      button({ label: 'Confirm my email', href: link }),
      paragraph(`This link expires in **${ttlMinutes} minutes**. If it's timed out, sign in and we'll send a fresh one.`),
      divider(),
      linkFallback(link),
      muted("Didn't sign up? You can ignore this email — nothing happens unless the link is opened."),
    ],
  });
}

/** EmailTemplate/signup-welcome.html */
export function signupWelcomeEmail({ name, contact }) {
  return renderEmail({
    subject: `Welcome to ${BRAND}${name ? `, ${firstName(name)}` : ''}`,
    preheader: 'Your account is ready — find your galleries and claim them.',
    contact,
    blocks: [
      eyebrow("You're in"),
      heading(name ? `Welcome, ${firstName(name)}.` : 'Welcome.'),
      lead("Your account is ready. Here's what it does:"),
      keyValue([
        { label: 'Your galleries', value: 'Browse galleries', href: `${SITE_URL}/galleries`, sub: "Every event you've been given access to, in one place." },
        { label: 'Claim a gallery', value: "Got a PIN from your photographer? Open the gallery and enter it — it's yours from then on." },
        { label: 'Downloads', value: 'Full-resolution files you buy live in your account permanently, no expiry.' },
      ]),
      button({ label: 'Go to my galleries', href: `${SITE_URL}/galleries` }),
      divider(),
      muted(`Manage your email, passkeys and two-factor sign-in any time from [your account page](${SITE_URL}/account).`),
    ],
  });
}

/** "We received your booking request" — the customer's copy. */
export function bookingReceivedEmail({ name, rows, contact }) {
  return renderEmail({
    subject: `We received your booking request — ${BRAND}`,
    preheader: "Thanks — we'll reach out shortly to confirm the details.",
    contact,
    blocks: [
      eyebrow('Booking request received'),
      heading(`Thanks, ${firstName(name)}!`),
      lead("We received your booking request and will reach out shortly to confirm the date, location, and payment. You're talking to the photographer, not a scheduling desk."),
      keyValue(rows.map(([label, value]) => ({ label, value }))),
      divider(),
      muted('Need to change something? Just reply to this email.'),
    ],
  });
}

/** The admin's typed reply to a booking request. A person wrote it, so no robot footer. */
export function bookingReplyEmail({ message, contact }) {
  return renderEmail({
    subject: `Re: Your booking request — ${BRAND}`,
    preheader: plain(message).split('\n')[0].slice(0, 140),
    contact,
    automated: false,
    blocks: [
      eyebrow('Your booking request'),
      heading(`A reply from ${BRAND}`),
      quote({ text: message }),
      divider(),
      muted('Reply to this email to continue the conversation.'),
    ],
  });
}

/**
 * Internal alerts to the admin inbox: a new booking, a payment, a refund
 * request. One shape for all of them — a heading, the facts as rows, and an
 * optional link into the dashboard.
 */
export function adminNoticeEmail({ subject, title, eyebrowText = 'Admin', rows = [], message, ctaLabel, ctaHref, contact }) {
  return renderEmail({
    subject,
    preheader: rows.length ? `${rows[0][0]}: ${plain(rows[0][1])}` : title,
    contact,
    blocks: [
      eyebrow(eyebrowText),
      heading(title),
      rows.length ? keyValue(rows.map(([label, value]) => ({ label, value }))) : null,
      message ? quote({ text: message }) : null,
      ctaHref ? button({ label: ctaLabel || 'Open the admin dashboard', href: ctaHref }) : null,
    ],
  });
}
