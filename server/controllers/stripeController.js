import { getSupabaseAdmin } from '../config/supabase.js';
import { adminNotificationRecipients, noReplySender, sendEmail, supportReplyTo } from '../lib/email.js';
import { adminNoticeEmail, downloadReadyEmail, receiptEmail } from '../lib/emailTemplates.js';
import { EXPRESS_DOWNLOAD, describePlan, expressPrice, expressTerms, formatPrice, planBundles } from '../lib/catalog.js';
import { PAYMENT_METHODS } from '../lib/refunds.js';
import { bookingsPaused, bookingsPausedError, paymentsEnabled } from '../lib/features.js';
import { findLiveProduct } from '../lib/livePackages.js';
import {
  constructStripeEvent,
  createCheckoutSession,
  createPaymentIntent,
  expandThinEvent,
  retrieveCheckoutSession,
  retrievePaymentIntent,
  stripeConfigured,
  updatePaymentIntent,
} from '../lib/stripe.js';
import { recordRedemption, resolveDiscount } from './discountController.js';
import { listOwnedPhotoIds } from './ownershipController.js';
import { getActiveGallerySettings, isPreRegisteredEmail } from './galleryPricingController.js';
import { resolveFullGalleryPriceCents } from '../lib/galleryEarlyBirdPricing.js';

const MAX_PHOTOS_PER_CHECKOUT = 250;

function badRequest(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

/**
 * How a purchase's `payment_method` reads on a receipt. Card is the default
 * and the only one the buyer typed a card number for; the rest are the
 * offline methods an admin records by hand, labelled the same way the admin
 * dashboard labels them.
 */
const PAYMENT_METHOD_LABELS = Object.fromEntries(PAYMENT_METHODS.map((m) => [m.value, m.label]));
function paymentMethodLabel(method) {
  if (!method || method === 'stripe') return 'Card';
  return PAYMENT_METHOD_LABELS[method] || null;
}

function siteUrl(env) {
  return String(env.SITE_URL || 'https://editgenlx.com').replace(/\/$/, '');
}

/**
 * Stripe Tax code for everything we sell: "Digital photographs/images —
 * downloaded, non-subscription, with permanent rights". Managed Payments is
 * on by default for this account and rejects any line item whose product has
 * no tax code, so inline `price_data` has to carry one. Matches the code
 * already set on the nine products in the Stripe dashboard.
 */
const DEFAULT_TAX_CODE = 'txcd_10501000';

/**
 * Exactly what the custom checkout form offers, in the order the Payment
 * Element should list it. Card covers Apple Pay and Google Pay, which ride
 * on the card rails; `link` powers the returning-buyer express button.
 * Affirm is deliberately absent — its ~$50 floor rules out most of the
 * catalog, so offering it only produces declined-at-the-last-step buyers.
 */
const PAYMENT_METHOD_TYPES = ['card', 'link', 'klarna', 'cashapp'];

/**
 * One line item for a catalog entry. Prefers a real Stripe Price when its
 * `STRIPE_PRICE_*` variable is set — the product then supplies its own tax
 * code and the sale is attributed to it in Stripe's reporting. Otherwise
 * builds an inline price, which works in test and live mode alike without
 * per-mode Price IDs.
 */
function toLineItem(env, product, quantity = 1) {
  const priceId = product.stripePriceEnv ? env[product.stripePriceEnv] : null;
  if (priceId) return { price: priceId, quantity };

  return {
    quantity,
    price_data: {
      currency: 'usd',
      unit_amount: product.priceCents,
      product_data: {
        name: product.name,
        ...(product.description ? { description: product.description } : {}),
        tax_code: env.STRIPE_PRODUCT_TAX_CODE || DEFAULT_TAX_CODE,
      },
    },
  };
}

/** The permanent, account-free delivery link emailed to every buyer. */
export function purchaseUrl(env, purchase) {
  return `${siteUrl(env)}/purchases/${purchase.id}?token=${encodeURIComponent(purchase.access_token)}`;
}

/**
 * Anonymous and signed-in checkout share this entry point. A `purchases` row
 * is created up front (status 'pending') so its UUID can be baked into the
 * Stripe success_url — the buyer lands on their permanent delivery page even
 * before the webhook has been processed.
 */
export async function startCheckout(env, {
  productKey = null,
  addOnKey = null,
  photoIds = null,
  galleryId = null,
  bookingId = null,
  email = null,
  user = null,
  returnPath = null,
  uiMode = 'embedded',
  discountCode = null,
  express = false,
  fullGallery = false,
}) {
  // Paused on purpose (src/lib/features.js). Checked here, not just by hiding
  // buttons, so a stale tab or a direct POST can't start a payment either.
  if (!paymentsEnabled(env)) {
    const err = new Error("Online payments are paused for now. Please get in touch and we'll sort it out directly.");
    err.status = 503;
    err.code = 'payments_paused';
    throw err;
  }

  // Bail before touching the database: without this, every click while Stripe
  // is unconfigured left a stranded `cancelled` purchase row behind.
  if (!stripeConfigured(env)) {
    console.error('[stripe] STRIPE_SECRET_KEY is not set — checkout cannot start');
    const err = new Error('Card payments are temporarily unavailable. Please try again shortly or get in touch.');
    err.status = 503;
    err.code = 'payments_unavailable';
    throw err;
  }

  const supabase = getSupabaseAdmin(env);
  const base = siteUrl(env);

  let lineItems;
  let pendingPhotoIds = [];
  let row = {
    user_id: user?.id || null,
    email: (email || user?.email || '').trim().toLowerCase() || null,
    gallery_id: galleryId || null,
    // booking_id is added below, once the booking is checked against the package.
    metadata: { return_path: returnPath || null, booking_id: null },
  };

  if (fullGallery || (Array.isArray(photoIds) && photoIds.length)) {
    // ---- À-la-carte, or every photo in one gallery ----
    let ids;
    if (fullGallery) {
      if (!galleryId) throw badRequest('galleryId is required to buy a full gallery.');
      const { data: galleryPhotos, error: galleryPhotosError } = await supabase
        .from('photos')
        .select('id')
        .eq('gallery_id', galleryId);
      if (galleryPhotosError) throw new Error(galleryPhotosError.message);
      if (!galleryPhotos?.length) throw badRequest('This gallery has no photos yet.');
      ids = galleryPhotos.map((p) => p.id);
    } else {
      ids = [...new Set(photoIds.filter(Boolean))];
      if (ids.length > MAX_PHOTOS_PER_CHECKOUT) {
        throw badRequest(`A single checkout is limited to ${MAX_PHOTOS_PER_CHECKOUT} photos.`);
      }
    }

    const { data: photos, error } = await supabase
      .from('photos')
      .select('id, gallery_id, filename')
      .in('id', ids);

    if (error) throw new Error(error.message);
    if (!photos?.length || photos.length !== ids.length) {
      throw badRequest('One or more selected photos no longer exist.');
    }

    const galleries = new Set(photos.map((p) => p.gallery_id));
    if (galleries.size > 1) {
      throw badRequest('All photos in a checkout must come from the same gallery.');
    }

    // ---- Never sell someone the same file twice ----
    // Anything already owned outright drops out before the price is worked
    // out. This runs server-side on purpose: the gallery shows the same
    // exclusion, but the amount charged has to be decided from what the
    // database says is owned, not from what the browser claims.
    //
    // Only permanent ownership counts. An express order bought a download
    // window, not the photograph, so it never exempts a later purchase —
    // which is exactly what makes buying it properly worth doing.
    const ownedIds = new Set(
      await listOwnedPhotoIds(env, ids, { userId: row.user_id, email: row.email })
    );
    const chargeable = photos.filter((p) => !ownedIds.has(p.id));

    if (!chargeable.length) {
      throw badRequest(
        ownedIds.size === 1
          ? 'You already own that photo — it is in your purchases, ready to download.'
          : 'You already own all of those photos — they are in your purchases, ready to download.'
      );
    }

    const chargeableIds = chargeable.map((p) => p.id);

    // Absent for the overwhelming majority of galleries, which keep using
    // the site-wide catalog pricing below untouched — this only kicks in
    // for a gallery an admin explicitly configured with its own schedule,
    // and drops out the instant an admin flips that gallery's promotion
    // toggle off, regardless of what a client believes about it.
    const gallerySettings = await getActiveGallerySettings(env, chargeable[0].gallery_id);

    if (express) {
      // ---- Express: flat per-photo, time-boxed, no credits at all ----
      // `credits_granted` stays 0 so fulfilment's spare-credit logic is a
      // no-op — an express buyer never touches a balance, signed in or not.
      //
      // Same price whoever buys it; the window differs. Recorded here for the
      // receipt wording, then re-derived at fulfilment from the row that was
      // actually paid, so the terms can't be spoofed from the browser.
      const amount = expressPrice(chargeable.length);
      const terms = expressTerms({ signedIn: !!user, photoCount: chargeable.length });

      row = {
        ...row,
        kind: 'express',
        gallery_id: chargeable[0].gallery_id,
        product_key: EXPRESS_DOWNLOAD.key,
        product_name: `${chargeable.length} photo${chargeable.length === 1 ? '' : 's'} · ${terms.windowHours}-hour download`,
        credits_granted: 0,
        credits_used: 0,
        amount_total: amount,
        metadata: {
          ...row.metadata,
          photo_count: chargeable.length,
          already_owned: ownedIds.size,
          express: true,
          window_hours: terms.windowHours,
          download_limit: terms.downloadLimit,
        },
      };

      lineItems = [toLineItem(env, EXPRESS_DOWNLOAD, chargeable.length)];
    } else if (fullGallery) {
      // ---- Full gallery, on this gallery's own early-bird/launch schedule ----
      // Every photo in the gallery, at one flat price instead of bundle math.
      // `fullGallery: true` is what the client asked for; the price itself is
      // never taken from the request — it's the server's own, independent
      // recomputation of what the buyer's email and the clock say it should
      // cost right now, exactly like the discount-code path below.
      if (!gallerySettings) {
        throw badRequest('This gallery does not offer a full-gallery purchase.');
      }
      const preRegistered = row.email
        ? await isPreRegisteredEmail(env, gallerySettings.gallery_id, row.email)
        : false;
      const resolved = resolveFullGalleryPriceCents({
        settings: gallerySettings,
        isPreRegistered: preRegistered,
        now: new Date(),
      });
      if (!resolved) {
        throw badRequest('Full-gallery pricing is not available for this gallery right now.');
      }

      row = {
        ...row,
        kind: 'photos',
        gallery_id: chargeable[0].gallery_id,
        product_key: 'full-gallery',
        product_name: `Full gallery access · ${chargeable.length} photo${chargeable.length === 1 ? '' : 's'}`,
        credits_granted: 0,
        credits_used: 0,
        amount_total: resolved.priceCents,
        metadata: {
          ...row.metadata,
          photo_count: chargeable.length,
          already_owned: ownedIds.size,
          full_gallery: true,
          pricing_tier: resolved.tier,
        },
      };

      lineItems = [toLineItem(env, { name: row.product_name, priceCents: resolved.priceCents }, 1)];
    } else if (gallerySettings) {
      // ---- À-la-carte, but this gallery has its own flat per-photo price ----
      const amount = chargeable.length * gallerySettings.individual_photo_cents;

      row = {
        ...row,
        kind: 'photos',
        gallery_id: chargeable[0].gallery_id,
        product_key: 'photo-download',
        product_name: `${chargeable.length} full-resolution photo${chargeable.length === 1 ? '' : 's'}`,
        credits_granted: 0,
        credits_used: 0,
        amount_total: amount,
        metadata: {
          ...row.metadata,
          photo_count: chargeable.length,
          already_owned: ownedIds.size,
          gallery_flat_price: true,
        },
      };

      lineItems = [toLineItem(env, {
        name: 'Full-resolution photo download',
        priceCents: gallerySettings.individual_photo_cents,
      }, chargeable.length)];
    } else {
      // Charge the cheapest bundle combination that covers the selection rather
      // than a flat per-photo rate — the same math the gallery quoted.
      const plan = planBundles(chargeable.length);

      row = {
        ...row,
        kind: 'photos',
        gallery_id: chargeable[0].gallery_id,
        product_key: 'photo-download',
        product_name: `${chargeable.length} full-resolution photo${chargeable.length === 1 ? '' : 's'}`,
        credits_granted: plan.totalCredits,
        credits_used: chargeable.length,
        amount_total: plan.totalCents,
        metadata: {
          ...row.metadata,
          photo_count: chargeable.length,
          already_owned: ownedIds.size,
          plan: describePlan(plan),
          leftover_credits: plan.leftover,
        },
      };

      lineItems = plan.items.map(({ bundle, quantity }) => toLineItem(env, bundle, quantity));
    }

    pendingPhotoIds = chargeableIds;
  } else {
    // ---- Catalog product: credit bundle or shoot package ----
    const product = await findLiveProduct(env, productKey);
    if (!product) throw badRequest('Unknown product.');
    if (product.kind === 'package' && !bookingId && bookingsPaused(env)) throw bookingsPausedError();

    // A guest has no account balance to hold credits, so their bundle is
    // redeemed against the gallery it was bought from — that context is
    // required up front rather than stranding the buyer after payment.
    if (product.kind === 'credits' && !user && !galleryId) {
      throw badRequest(
        'Sign in to buy a download bundle, or buy it from the gallery you want the photos from.'
      );
    }

    // A download bundle riding along with a session package, bought on
    // /booking in the same payment. Still filed as the package (it confirms
    // the booking); the bundle's credits go through credits_granted, which
    // fulfillment already lands on the account balance and refunds already
    // claw back — so nothing downstream needs to know it was a combo.
    let addOn = null;
    if (addOnKey) {
      addOn = await findLiveProduct(env, addOnKey);
      if (product.kind !== 'package' || !addOn || addOn.kind !== 'credits') {
        throw badRequest("That add-on can't be combined with this purchase.");
      }
      if (!user) throw badRequest('Sign in to add download credits to your booking.');
    }

    // Payment marks the booking paid and confirmed, so it has to be for the
    // package that was booked — otherwise the cheapest product could be used
    // to pay off the most expensive booking.
    if (bookingId) {
      if (product.kind !== 'package') throw badRequest('Only a session package can pay for a booking.');
      const { data: booking, error: bookingError } = await supabase
        .from('bookings')
        .select('id, package_key, status, payment_status')
        .eq('id', bookingId)
        .maybeSingle();
      if (bookingError) throw new Error(bookingError.message);
      if (!booking) throw badRequest('That booking no longer exists.', 404);
      if (booking.payment_status === 'paid') throw badRequest('This booking has already been paid.', 409);
      if (booking.status === 'cancelled') throw badRequest('This booking was cancelled.', 409);
      if (booking.package_key !== product.key) throw badRequest("That package doesn't match this booking.");
      row.metadata = { ...row.metadata, booking_id: booking.id };
    }

    row = {
      ...row,
      kind: product.kind,
      product_key: product.key,
      product_name: addOn ? `${product.name} + ${addOn.name}` : product.name,
      credits_granted: (product.credits || 0) + (addOn?.credits || 0),
      amount_total: product.priceCents + (addOn?.priceCents || 0),
      ...(addOn ? { metadata: { ...row.metadata, add_on_key: addOn.key } } : {}),
    };

    if (row.gallery_id) {
      const { data: gallery } = await supabase
        .from('galleries')
        .select('id')
        .eq('id', row.gallery_id)
        .maybeSingle();
      if (!gallery) throw badRequest('That gallery no longer exists.');
    }

    lineItems = [toLineItem(env, product, 1), ...(addOn ? [toLineItem(env, addOn, 1)] : [])];
  }

  // ---- Discount code ----
  // Applied to the amount, not to the line items: our codes re-price the
  // PaymentIntent that the custom form charges. A hosted/embedded Checkout
  // Session bills its line items instead and carries `allow_promotion_codes`,
  // so it uses Stripe's own promotion codes rather than these.
  row.subtotal_cents = row.amount_total;

  if (discountCode) {
    if (uiMode !== 'custom') {
      throw badRequest('Discount codes apply to the on-site payment form. Use a Stripe promotion code here instead.');
    }
    const { record, discountCents, totalCents } = await resolveDiscount(env, discountCode, {
      subtotalCents: row.amount_total,
      kind: row.kind,
      userId: row.user_id,
      email: row.email,
    });

    row.discount_code_id = record.id;
    row.discount_code = record.code;
    row.discount_cents = discountCents;
    row.amount_total = totalCents;
  }

  const { data: purchase, error: insertError } = await supabase
    .from('purchases')
    .insert(row)
    .select()
    .single();

  if (insertError) throw new Error(insertError.message);

  if (pendingPhotoIds.length) {
    const { error: itemsError } = await supabase
      .from('purchase_items')
      .insert(pendingPhotoIds.map((photo_id) => ({ purchase_id: purchase.id, photo_id })));
    if (itemsError) throw new Error(itemsError.message);
  }

  const successUrl = `${purchaseUrl(env, purchase)}&checkout=success`;
  const cancelUrl = `${base}${returnPath && returnPath.startsWith('/') ? returnPath : '/booking'}?checkout=cancelled`;

  // Embedded keeps the payment form on our own page inside our own layout.
  // `redirect_on_completion: never` means Stripe hands control back via the
  // onComplete callback instead of navigating away, so the buyer never leaves
  // the site at all. Hosted mode stays available as a fallback.
  const embedded = uiMode === 'embedded';
  const uiParams = embedded
    ? { ui_mode: 'embedded', redirect_on_completion: 'never' }
    : { success_url: successUrl, cancel_url: cancelUrl };

  // Managed Payments makes Link the merchant of record: Stripe collects and
  // remits sales tax for us, but the checkout wears Link's branding ("Sold
  // through Link") and ignores our Dashboard branding entirely. Setting
  // STRIPE_MANAGED_PAYMENTS=false hands the sale — and the tax obligation —
  // back to us, in exchange for a checkout that follows our own branding.
  const managedPaymentsOff = String(env.STRIPE_MANAGED_PAYMENTS || '').toLowerCase() === 'false';
  const managedParams = managedPaymentsOff ? { managed_payments: { enabled: 'false' } } : {};

  // ---- Fully custom form: a bare PaymentIntent, rendered by our own
  // Elements form. Stripe supplies no UI here at all, which is what lets the
  // form be themed to match the site instead of wearing Stripe's styling.
  if (uiMode === 'custom') {
    let intent;
    try {
      intent = await createPaymentIntent(env, {
        amount: row.amount_total,
        currency: 'usd',
        // Listed explicitly rather than via automatic_payment_methods. The
        // automatic mode mirrors whatever the Dashboard has switched on,
        // which pulled in Affirm — unusable here because most of what we
        // sell falls under its $50 minimum. Naming the four we want keeps
        // the form fixed no matter what the account config does later.
        // `link` is included deliberately even though its Dashboard display
        // preference is off: an explicit list overrides that, which is what
        // brings back the "pay with your saved card" express button.
        payment_method_types: PAYMENT_METHOD_TYPES,
        description: row.product_name || 'EditGenlx purchase',
        ...(row.email ? { receipt_email: row.email } : {}),
        metadata: {
          purchase_id: purchase.id,
          kind: row.kind,
          user_id: row.user_id || '',
          gallery_id: row.gallery_id || '',
          credits: String(row.credits_granted || 0),
        },
      }, { idempotencyKey: `pi_${purchase.id}` });
    } catch (err) {
      await supabase.from('purchases').update({ status: 'cancelled' }).eq('id', purchase.id);
      throw err;
    }

    await supabase
      .from('purchases')
      .update({ stripe_payment_intent: intent.id })
      .eq('id', purchase.id);

    return {
      mode: 'custom',
      clientSecret: intent.client_secret,
      url: null,
      paymentIntentId: intent.id,
      purchaseId: purchase.id,
      accessToken: purchase.access_token,
      amountTotal: row.amount_total,
      subtotalCents: row.subtotal_cents,
      discountCents: row.discount_cents || 0,
      discountCode: row.discount_code || null,
      productName: row.product_name,
      creditsGranted: row.credits_granted || 0,
      returnUrl: successUrl,
    };
  }

  let session;
  try {
    session = await createCheckoutSession(env, {
      mode: 'payment',
      line_items: lineItems,
      client_reference_id: purchase.id,
      ...uiParams,
      ...managedParams,
      allow_promotion_codes: true,
      ...(row.email ? { customer_email: row.email } : {}),
      ...(row.email ? {} : { customer_creation: 'if_required' }),
      metadata: {
        purchase_id: purchase.id,
        kind: row.kind,
        user_id: row.user_id || '',
        gallery_id: row.gallery_id || '',
        credits: String(row.credits_granted || 0),
      },
      payment_intent_data: {
        metadata: { purchase_id: purchase.id },
      },
    }, { idempotencyKey: `checkout_${purchase.id}` });
  } catch (err) {
    // Don't leave a dangling pending row behind a failed session creation.
    await supabase.from('purchases').update({ status: 'cancelled' }).eq('id', purchase.id);
    throw err;
  }

  await supabase
    .from('purchases')
    .update({ stripe_session_id: session.id })
    .eq('id', purchase.id);

  return {
    mode: embedded ? 'embedded' : 'hosted',
    // Exactly one of these is set: `clientSecret` mounts the on-site form,
    // `url` sends the buyer to Stripe's hosted page.
    clientSecret: session.client_secret || null,
    url: session.url || null,
    sessionId: session.id,
    purchaseId: purchase.id,
    accessToken: purchase.access_token,
  };
}

/**
 * Applies (or clears) a discount code on an order that is already mid-checkout,
 * re-pricing the PaymentIntent in place.
 *
 * Re-pricing beats starting over: the buyer keeps the card details they have
 * already typed, and no orphan `pending` purchase is left behind. The client
 * calls `elements.fetchUpdates()` afterwards so the Payment Element re-reads
 * the new amount.
 *
 * Only a pending, unpaid order can be re-priced — once money has moved, the
 * amount is history.
 */
export async function applyDiscountToCheckout(env, purchaseId, {
  code = null,
  accessToken = null,
  user = null,
}) {
  const supabase = getSupabaseAdmin(env);

  const { data: purchase, error } = await supabase
    .from('purchases')
    .select('*')
    .eq('id', purchaseId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!purchase) throw badRequest('Order not found.', 404);

  // Ownership: the unguessable access token, or the signed-in buyer.
  const owns = (accessToken && accessToken === purchase.access_token)
    || (user?.id && purchase.user_id === user.id);
  if (!owns) throw badRequest('Not authorised for this order.', 403);

  if (purchase.status !== 'pending') throw badRequest('This order has already been paid.', 409);
  if (!purchase.stripe_payment_intent) throw badRequest('This order has no payment to re-price.', 409);

  const subtotal = purchase.subtotal_cents ?? purchase.amount_total ?? 0;

  let patch;
  let view = null;

  if (!code) {
    // Clearing the code puts the order back to its list price.
    patch = {
      discount_code_id: null,
      discount_code: null,
      discount_cents: 0,
      amount_total: subtotal,
    };
  } else {
    const { record, discountCents, totalCents, publicView } = await resolveDiscount(env, code, {
      subtotalCents: subtotal,
      kind: purchase.kind,
      userId: purchase.user_id,
      email: purchase.email,
    });

    patch = {
      discount_code_id: record.id,
      discount_code: record.code,
      discount_cents: discountCents,
      amount_total: totalCents,
    };
    view = publicView;
  }

  // Stripe first: if it refuses the new amount, our row must not claim a
  // discount the customer will not actually be charged.
  await updatePaymentIntent(env, purchase.stripe_payment_intent, {
    amount: patch.amount_total,
    metadata: { purchase_id: purchase.id, discount_code: patch.discount_code || '' },
  });

  const { error: updateError } = await supabase
    .from('purchases')
    .update({ ...patch, subtotal_cents: subtotal })
    .eq('id', purchase.id)
    .eq('status', 'pending');

  if (updateError) throw new Error(updateError.message);

  return {
    amountTotal: patch.amount_total,
    subtotalCents: subtotal,
    discountCents: patch.discount_cents,
    discount: view,
  };
}

/**
 * Marks a pending purchase paid and hands out everything it entitles:
 * account credits for a signed-in buyer, permanent photo entitlements for a
 * guest, and the delivery email either way. Safe to call repeatedly — the
 * first call that flips `status` to 'paid' is the only one that fulfils.
 */
export async function fulfillCheckoutSession(env, session) {
  if (session.payment_status && session.payment_status !== 'paid') {
    return { fulfilled: false, reason: `payment_status=${session.payment_status}` };
  }

  return fulfillPurchase(env, {
    purchaseId: session.client_reference_id || session.metadata?.purchase_id,
    sessionId: session.id,
    paymentIntentId: typeof session.payment_intent === 'string'
      ? session.payment_intent
      : session.payment_intent?.id || null,
    email: session.customer_details?.email || session.customer_email || null,
    customerName: session.customer_details?.name || null,
    amountTotal: session.amount_total,
    currency: session.currency,
  });
}

/**
 * Fulfilment for the custom Elements form, which has no Checkout Session —
 * only a PaymentIntent carrying `purchase_id` in its metadata.
 */
export async function fulfillPaymentIntent(env, intent) {
  if (intent.status !== 'succeeded') {
    return { fulfilled: false, reason: `payment_intent status=${intent.status}` };
  }

  return fulfillPurchase(env, {
    purchaseId: intent.metadata?.purchase_id,
    paymentIntentId: intent.id,
    email: intent.receipt_email || intent.charges?.data?.[0]?.billing_details?.email || null,
    customerName: intent.charges?.data?.[0]?.billing_details?.name || null,
    amountTotal: intent.amount_received ?? intent.amount,
    currency: intent.currency,
  });
}

/**
 * The one place a purchase becomes paid, whichever payment surface produced
 * it. Grants credits, writes entitlements, confirms a booking and sends the
 * delivery email. Safe to call repeatedly — only the call that flips `status`
 * from 'pending' to 'paid' does any of it.
 */
async function fulfillPurchase(env, {
  purchaseId,
  sessionId = null,
  paymentIntentId = null,
  email: rawEmail = null,
  customerName = null,
  amountTotal = null,
  currency = null,
}) {
  const supabase = getSupabaseAdmin(env);

  let query = supabase.from('purchases').select('*');
  if (purchaseId) query = query.eq('id', purchaseId);
  else if (sessionId) query = query.eq('stripe_session_id', sessionId);
  else if (paymentIntentId) query = query.eq('stripe_payment_intent', paymentIntentId);
  else return { fulfilled: false, reason: 'no-purchase-reference' };

  const { data: purchase, error } = await query.maybeSingle();

  if (error) throw new Error(error.message);
  if (!purchase) {
    console.error('[stripe] No purchase row for', purchaseId || sessionId || paymentIntentId);
    return { fulfilled: false, reason: 'purchase-not-found' };
  }
  if (purchase.status === 'paid') {
    return { fulfilled: false, reason: 'already-fulfilled', purchase };
  }

  const email = (rawEmail || purchase.email || '').trim().toLowerCase() || null;

  // The express window starts when the money clears, not when checkout began —
  // a buyer who sat on the payment form for ten minutes gets their full window.
  // Null for every other kind, which keeps them permanent.
  //
  // Terms are decided by whether the buyer had an account at the moment they
  // paid: an account order is recoverable and gets 24 hours, a guest order is
  // only as private as its link and gets 2 hours plus a download budget.
  const paidAt = new Date();
  const isExpress = purchase.kind === 'express';
  const terms = isExpress
    ? expressTerms({
      signedIn: !!purchase.user_id,
      photoCount: purchase.metadata?.photo_count || 1,
    })
    : null;
  const expiresAt = terms
    ? new Date(paidAt.getTime() + terms.windowHours * 60 * 60 * 1000).toISOString()
    : null;

  // Conditional update on status='pending' — two concurrent webhook
  // deliveries can't both win this race, so credits are granted once.
  const { data: paid, error: updateError } = await supabase
    .from('purchases')
    .update({
      status: 'paid',
      paid_at: paidAt.toISOString(),
      ...(expiresAt ? { expires_at: expiresAt } : {}),
      ...(terms?.downloadLimit ? { download_limit: terms.downloadLimit } : {}),
      email,
      customer_name: customerName || purchase.customer_name || null,
      amount_total: amountTotal ?? purchase.amount_total,
      currency: currency || purchase.currency,
      ...(sessionId ? { stripe_session_id: sessionId } : {}),
      ...(paymentIntentId ? { stripe_payment_intent: paymentIntentId } : {}),
    })
    .eq('id', purchase.id)
    .eq('status', 'pending')
    .select()
    .maybeSingle();

  if (updateError) throw new Error(updateError.message);
  if (!paid) return { fulfilled: false, reason: 'already-fulfilled' };

  // ---- Signed-in buyer: unspent credits land on the account balance ----
  // A bundle bought outright grants all of them; a photo selection has
  // already spent `credits_used` on the chosen photos, so only the overshoot
  // from rounding up to a bundle carries over.
  const spareCredits = Math.max((paid.credits_granted || 0) - (paid.credits_used || 0), 0);

  if (paid.user_id && spareCredits > 0) {
    const { error: creditError } = await supabase.rpc('grant_download_credits', {
      p_user_id: paid.user_id,
      p_credits: spareCredits,
      p_purchase_id: paid.id,
      p_reason: paid.product_name || 'purchase',
    });
    if (creditError) {
      console.error('[stripe] Failed to grant credits:', creditError.message);
    } else {
      await supabase.from('purchases').update({ credited_to_balance: true }).eq('id', paid.id);
      paid.credited_to_balance = true;
    }
  }

  // ---- Photo entitlement rows, guest or not ----
  const { data: items } = await supabase
    .from('purchase_items')
    .select('photo_id')
    .eq('purchase_id', paid.id);

  if (items?.length) {
    // Filtered insert rather than upsert: the uniqueness guards are partial
    // indexes (one for account rows, one for guest-email rows), which
    // PostgREST can't target with an on-conflict column list.
    const photoIds = items.map((item) => item.photo_id);
    let ownedQuery = supabase
      .from('photo_purchases')
      .select('id, photo_id, expires_at')
      .in('photo_id', photoIds);
    ownedQuery = paid.user_id ? ownedQuery.eq('user_id', paid.user_id) : ownedQuery.eq('email', email);
    const { data: owned } = await ownedQuery;

    // A lapsed express entitlement still occupies the (user, photo) unique
    // index, so a repeat express purchase of the same photo would be filtered
    // out as "already owned" and silently deliver nothing. Those rows are
    // renewed in place; only genuinely live ones are skipped.
    const now = Date.now();
    const live = new Set();
    const lapsed = [];
    for (const row of owned || []) {
      const stillValid = !row.expires_at || new Date(row.expires_at).getTime() > now;
      if (stillValid) live.add(row.photo_id);
      else lapsed.push(row);
    }

    const rows = photoIds
      .filter((photoId) => !live.has(photoId) && !lapsed.some((r) => r.photo_id === photoId))
      .map((photo_id) => ({
        photo_id,
        user_id: paid.user_id,
        email,
        stripe_session_id: sessionId,
        purchase_id: paid.id,
        // The deadline lives on the entitlement because that is what the
        // download authorizer reads; `expires_at` null means permanent.
        source: expiresAt ? 'express' : 'purchase',
        ...(expiresAt ? { expires_at: expiresAt } : {}),
      }));

    const { error: entitlementError } = rows.length
      ? await supabase.from('photo_purchases').insert(rows)
      : { error: null };
    if (entitlementError) {
      // The purchase-id delivery page authorizes off purchase_items directly,
      // so a failed upsert here degrades reach (gallery page won't recognize
      // them) rather than blocking the buyer's downloads.
      console.error('[stripe] Failed to write photo entitlements:', entitlementError.message);
    }

    // Renew the lapsed ones onto this purchase. A buyer who paid again for a
    // photo whose window closed gets a fresh window — and if they bought it
    // outright this time, `expires_at: null` makes it permanent.
    for (const row of lapsed.filter((r) => photoIds.includes(r.photo_id))) {
      const { error: renewError } = await supabase
        .from('photo_purchases')
        .update({
          purchase_id: paid.id,
          source: expiresAt ? 'express' : 'purchase',
          expires_at: expiresAt,
        })
        .eq('id', row.id);
      if (renewError) console.error('[stripe] Failed to renew entitlement:', renewError.message);
    }
  }

  // ---- Session package: the payment confirms the booked date ----
  const bookingId = paid.metadata?.booking_id;
  if (bookingId) {
    const { error: bookingError } = await supabase
      .from('bookings')
      .update({ payment_status: 'paid', status: 'confirmed', purchase_id: paid.id })
      .eq('id', bookingId);
    if (bookingError) {
      console.error('[stripe] Failed to confirm booking:', bookingError.message);
    }
  }

  // ---- Discount code: count it only now that the order is actually paid ----
  await recordRedemption(env, paid).catch((err) => {
    console.error('[stripe] Discount redemption failed:', err.message);
  });

  // ---- The books ----
  await recordSaleInFinance(env, paid).catch((err) => {
    console.error('[stripe] Finance entry failed:', err.message);
  });

  await sendDeliveryEmail(env, paid, items?.length || 0).catch((err) => {
    console.error('[stripe] Delivery email failed:', err.message);
  });

  return { fulfilled: true, purchase: paid };
}

/** What a sale is filed under in the ledger, by what was actually bought. */
const FINANCE_CATEGORY = {
  package: 'Bookings',
  credits: 'Downloads',
  photos: 'Downloads',
};

/**
 * Books a paid purchase as income the moment it is fulfilled, so the Finance
 * page reflects real takings without anything being retyped.
 *
 * Amounts are gross — what the customer paid. Stripe's processing fee is not
 * deducted here: it isn't on the event payload (it lives on the charge's
 * balance transaction) and fetching it would put another network call in the
 * webhook's path. Record fees as a periodic expense from a Stripe payout
 * report instead.
 *
 * The unique index on (purchase_id) where source='purchase' makes this safe to
 * call twice — a retried webhook hits the conflict and is ignored rather than
 * counting the same sale again.
 */
async function recordSaleInFinance(env, purchase) {
  if (!purchase?.amount_total || purchase.amount_total <= 0) return { skipped: true };

  const supabase = getSupabaseAdmin(env);
  const who = purchase.customer_name || purchase.email || 'guest';

  const { error } = await supabase.from('finance_entries').insert({
    type: 'income',
    amount_cents: purchase.amount_total,
    description: `${purchase.product_name || 'Purchase'} — ${who}`,
    category: FINANCE_CATEGORY[purchase.kind] || 'Sales',
    occurred_on: (purchase.paid_at || new Date().toISOString()).slice(0, 10),
    gallery_id: purchase.gallery_id || null,
    purchase_id: purchase.id,
    source: 'purchase',
  });

  // 23505 = the idempotency index did its job; the sale is already booked.
  if (error && error.code !== '23505') throw new Error(error.message);
  return { recorded: !error };
}

async function sendDeliveryEmail(env, purchase, photoCount) {
  if (!purchase.email) return;

  const supabase = getSupabaseAdmin(env);
  const link = purchaseUrl(env, purchase);
  const total = purchase.amount_total != null ? formatPrice(purchase.amount_total) : '';

  const what = purchase.kind === 'photos'
    ? `${photoCount} full-resolution photo${photoCount === 1 ? '' : 's'}`
    : purchase.credits_granted > 0
      ? `${purchase.product_name} — ${purchase.credits_granted} full-resolution download${purchase.credits_granted === 1 ? '' : 's'}`
      : purchase.product_name;

  // Rounding up to the cheapest bundle often leaves a credit or two over.
  const spare = Math.max((purchase.credits_granted || 0) - (purchase.credits_used || 0), 0);
  const spareNote = spare > 0
    ? purchase.credited_to_balance
      ? `${spare} spare download credit${spare === 1 ? '' : 's'} went to your account balance — spend them on any photo, any time.`
      : `You have ${spare} download${spare === 1 ? '' : 's'} left on this purchase — pick which photos to use them on from the link above.`
    : '';

  // Three different things can be bought, and only one of them has files
  // attached at the moment money changes hands:
  //   package — books a shoot date; the gallery arrives days later
  //   credits — buys downloads that aren't pointed at any photo yet
  //   photos  — specific images, ready immediately
  // Promising "download your photos" for the first two is a lie, so the
  // template gives each its own subject line and call to action. Bundle buyers
  // get the download link later, from sendDownloadReadyEmail, once they
  // actually spend a credit on something.
  const isCredits = purchase.kind === 'credits';
  // Read off the paid row rather than the catalog: the terms depend on whether
  // the buyer had an account, and the row is what actually got stamped.
  const expressWindowHours = purchase.metadata?.window_hours || EXPRESS_DOWNLOAD.windowHours;

  // The receipt shows the pre-discount line and the discount separately when
  // a code was used, so the maths on the page adds up to what was charged.
  const subtotalCents = purchase.subtotal_cents ?? purchase.amount_total;
  const discountCents = purchase.discount_cents || 0;

  const replyTo = supportReplyTo(env);

  await sendEmail(env, {
    to: purchase.email,
    from: noReplySender(env),
    replyTo,
    ...receiptEmail({
      name: purchase.customer_name,
      kind: purchase.kind,
      productName: purchase.product_name,
      itemLabel: what,
      subtotal: subtotalCents != null ? formatPrice(subtotalCents) : '',
      discountLabel: purchase.discount_code ? `Discount (${purchase.discount_code})` : 'Discount',
      discountAmount: discountCents ? formatPrice(discountCents) : '',
      total,
      link,
      orderId: purchase.id,
      paidAt: purchase.paid_at,
      paymentMethod: paymentMethodLabel(purchase.payment_method),
      expiresAt: purchase.expires_at,
      windowHours: expressWindowHours,
      downloadBudget: purchase.download_limit || null,
      spareNote,
      creditsGranted: purchase.credits_granted || 0,
      creditedToBalance: !!purchase.credited_to_balance,
      contact: replyTo,
    }),
  });

  // Only a photos purchase has delivered a download link at this point. For
  // credits the stamp is left clear so sendDownloadReadyEmail can claim it on
  // the first redemption.
  if (!isCredits) {
    await supabase
      .from('purchases')
      .update({ delivery_email_sent_at: new Date().toISOString() })
      .eq('id', purchase.id);
  }

  const admins = adminNotificationRecipients(env);
  if (admins.length) {
    await sendEmail(env, {
      to: admins,
      from: noReplySender(env),
      // Replying to the alert reaches the buyer directly, which is almost
      // always what you want after seeing "payment received".
      replyTo: purchase.email || undefined,
      ...adminNoticeEmail({
        subject: `Payment received — ${total || purchase.product_name}`,
        eyebrowText: 'Sales',
        title: 'New purchase',
        rows: [
          ['Product', `${purchase.product_name || 'Purchase'}${total ? ` — ${total}` : ''}`],
          ['Buyer', `${purchase.email}${purchase.user_id ? ' (registered account)' : ' (guest)'}`],
          ['Purchase ID', purchase.id],
        ],
        ctaLabel: 'Open the admin dashboard',
        ctaHref: `${siteUrl(env)}/admin`,
        contact: replyTo,
      }),
    }).catch((err) => console.error('[stripe] Admin notification failed:', err.message));
  }
}

/**
 * Reconciles a refund Stripe told us about.
 *
 * Three things can land here: a refund the admin just issued from our own
 * dashboard (already recorded, and already partial-aware), one issued straight
 * from the Stripe dashboard, and a chargeback. Only the difference between
 * what Stripe says has been refunded and what our ledger already knows about
 * gets written, so our own refunds are never double-counted — and a *partial*
 * refund no longer wipes out entitlements the client still paid for.
 */
async function markPurchaseRefunded(env, { paymentIntentId, sessionId, amountRefunded = null, chargeAmount = null, isDispute = false }) {
  const supabase = getSupabaseAdmin(env);
  let query = supabase.from('purchases').select('*');
  query = paymentIntentId
    ? query.eq('stripe_payment_intent', paymentIntentId)
    : query.eq('stripe_session_id', sessionId);

  const { data: purchase } = await query.maybeSingle();
  if (!purchase) return { updated: false, reason: 'purchase-not-found' };
  if (purchase.status === 'refunded' || purchase.status === 'cancelled') return { updated: false, reason: 'already-refunded' };

  // A dispute takes the whole charge; a refund reports its running total.
  const stripeTotal = isDispute
    ? (chargeAmount ?? purchase.amount_total ?? 0)
    : (amountRefunded ?? purchase.amount_total ?? 0);
  const alreadyRecorded = purchase.refunded_amount_cents || 0;
  const delta = Math.max(stripeTotal - alreadyRecorded, 0);

  if (delta <= 0) return { updated: false, reason: 'already-recorded' };

  const { error: recordError } = await supabase.rpc('record_refund', {
    p_purchase_id: purchase.id,
    p_amount_cents: delta,
    p_method: 'stripe',
    p_reason_code: isDispute ? 'chargeback' : 'other',
    p_reason: isDispute ? 'Chargeback filed with the card issuer' : 'Refund issued in Stripe',
    p_stripe_refund_id: null,
    p_metadata: { source: 'stripe_webhook' },
  });

  if (recordError) {
    console.error('[stripe] Failed to record webhook refund:', recordError.message);
    return { updated: false, reason: 'record-failed' };
  }

  // Entitlements only come back when the whole charge has gone back. Section 9
  // of the refund policy keeps a part-refunded order otherwise intact.
  const fullyRefunded = alreadyRecorded + delta >= (purchase.amount_total || 0);
  if (!fullyRefunded) return { updated: true, partial: true };

  await supabase.from('photo_purchases').delete().eq('purchase_id', purchase.id);

  if (purchase.user_id && purchase.credited_to_balance && purchase.credits_granted > 0) {
    // Never claw back more than the balance actually holds — a client who
    // already spent their credits shouldn't be left owing us.
    const { data: profile } = await supabase
      .from('profiles')
      .select('download_credits')
      .eq('id', purchase.user_id)
      .maybeSingle();
    const take = Math.min(purchase.credits_granted, profile?.download_credits ?? 0);
    if (take > 0) {
      const { error: clawbackError } = await supabase.rpc('grant_download_credits', {
        p_user_id: purchase.user_id,
        p_credits: -take,
        p_purchase_id: purchase.id,
        p_reason: 'refund',
      });
      if (clawbackError) console.error('[stripe] Failed to take back credits:', clawbackError.message);
    }
  }

  return { updated: true };
}

/**
 * Webhook entry point. `rawBody` must be the untouched request text — the
 * signature is computed over those exact bytes.
 */
export async function handleStripeWebhook(env, rawBody, signature) {
  const event = await expandThinEvent(env, await constructStripeEvent(env, rawBody, signature));

  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      const result = await fulfillCheckoutSession(env, event.data.object);
      return { received: true, type: event.type, ...result, purchase: undefined };
    }

    case 'checkout.session.expired': {
      const supabase = getSupabaseAdmin(env);
      await supabase
        .from('purchases')
        .update({ status: 'cancelled' })
        .eq('stripe_session_id', event.data.object.id)
        .eq('status', 'pending');
      return { received: true, type: event.type };
    }

    // The custom Elements form settles as a PaymentIntent, with no Checkout
    // Session involved at all.
    case 'payment_intent.succeeded': {
      const result = await fulfillPaymentIntent(env, event.data.object);
      return { received: true, type: event.type, ...result, purchase: undefined };
    }

    case 'charge.refunded':
    case 'charge.dispute.created': {
      // A dispute event's object is the Dispute, not the Charge — both carry
      // `payment_intent`, but only the charge reports `amount_refunded`.
      const object = event.data.object;
      const isDispute = event.type === 'charge.dispute.created';
      const result = await markPurchaseRefunded(env, {
        paymentIntentId: typeof object.payment_intent === 'string' ? object.payment_intent : object.payment_intent?.id,
        amountRefunded: isDispute ? null : object.amount_refunded,
        chargeAmount: object.amount,
        isDispute,
      });
      return { received: true, type: event.type, ...result };
    }

    default:
      return { received: true, type: event.type, ignored: true };
  }
}

/**
 * Fallback for the buyer who lands on their delivery page before Stripe's
 * webhook arrives (or when the webhook endpoint isn't configured yet): pull
 * the session straight from Stripe and fulfil from that.
 */
export async function reconcilePurchase(env, purchase) {
  if (purchase?.status !== 'pending') return purchase;
  if (!stripeConfigured(env)) return purchase;

  try {
    // Whichever surface produced this purchase, ask Stripe what actually
    // happened rather than trusting the browser that landed here.
    const result = purchase.stripe_session_id
      ? await fulfillCheckoutSession(env, await retrieveCheckoutSession(env, purchase.stripe_session_id))
      : purchase.stripe_payment_intent
        ? await fulfillPaymentIntent(env, await retrievePaymentIntent(env, purchase.stripe_payment_intent))
        : null;
    if (result?.purchase) return result.purchase;
  } catch (err) {
    console.error('[stripe] Reconcile failed:', err.message);
  }
  return purchase;
}

/**
 * Shared body for "your files are ready". Bundle buyers get a receipt at
 * checkout with nothing attached to it yet; this is the message that actually
 * carries a download link, and it goes out when they spend a credit rather
 * than when they pay.
 */
function downloadReadyMessage(env, { name, link, note }) {
  const replyTo = supportReplyTo(env);
  return {
    from: noReplySender(env),
    replyTo,
    ...downloadReadyEmail({ name, link, note, contact: replyTo }),
  };
}

/**
 * Sent the first time a guest spends one of a bundle's downloads. Redeeming
 * ten photos must produce one email, not ten, so the send is gated on
 * `delivery_email_sent_at` — and the stamp is claimed with a conditional
 * update *before* sending, which doubles as the lock against two concurrent
 * redemptions both slipping through.
 */
export async function sendDownloadReadyEmail(env, purchase) {
  if (!purchase?.email || purchase.delivery_email_sent_at) return { skipped: true };

  const supabase = getSupabaseAdmin(env);
  const { data: claimed } = await supabase
    .from('purchases')
    .update({ delivery_email_sent_at: new Date().toISOString() })
    .eq('id', purchase.id)
    .is('delivery_email_sent_at', null)
    .select('id')
    .maybeSingle();
  if (!claimed) return { skipped: true };

  await sendEmail(env, {
    to: purchase.email,
    ...downloadReadyMessage(env, {
      name: purchase.customer_name,
      link: purchaseUrl(env, purchase),
      note: 'You just unlocked your first photo from this bundle. Everything you pick is on this page, permanently — no account needed.',
    }),
  });

  return { sent: true };
}

/**
 * The signed-in equivalent, for credits spent from an account balance. There
 * is no single purchase row to stamp here, so the caller decides when this is
 * the first unlock worth emailing about.
 */
export async function sendAccountDownloadEmail(env, { email, name, userId }) {
  if (!email) return { skipped: true };

  await sendEmail(env, {
    to: email,
    ...downloadReadyMessage(env, {
      name,
      link: `${siteUrl(env)}/purchases/${userId}`,
      note: 'You spent a download credit — the full-resolution file is unlocked and waiting in your account.',
    }),
  });

  return { sent: true };
}
