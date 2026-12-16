import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { downloadZip } from 'client-zip';
import {
  authorizePhotoDownload,
  claimGalleryBySlug,
  claimGalleryWithPassword,
  createGallery,
  deleteGallery,
  deletePhoto,
  generateGalleryPin,
  getGalleryById,
  getGalleryBySlug,
  isSlugAvailable,
  isUserAdmin,
  listGalleries,
  listGallerySuggestions,
  listGalleryPhotos,
  notifyGalleryReady,
  registerPhotos,
  reorderFeaturedGalleries,
  reorderGalleryPhotos,
  setGalleryExpiration,
  setPhotoSections,
  updateGallery,
  updateGalleryDesign,
  verifyAdminUser,
  viewPasswordMatches,
} from '../controllers/galleryController.js';
import {
  createBannerUploadUrl,
  createDualUploadUrls,
  createSignedUrl,
  proxyUploadObject,
} from '../controllers/storageController.js';
import {
  getAuthedUser,
  getMyProfile,
  listMyGalleries,
  updateMyProfile,
  userHasGalleryAccess,
} from '../controllers/profileController.js';
import {
  assertCanManageSharing,
  createShareLink,
  inviteByEmail,
  listAccessGrants,
  listShareLinks,
  resolveSharedGallery,
  revokeAccessGrant,
  revokeShareLink,
} from '../controllers/sharingController.js';
import {
  adjustCredits,
  banIdentity,
  clearMfaFactors,
  confirmUserEmail,
  getUserDetail,
  liftBans,
  searchUsers,
  sendPasswordReset,
  setUserPassword,
  updateUserEmail,
} from '../controllers/adminUsersController.js';
import {
  sendEmailMfaCode,
  sessionKeyFor,
  setEmailMfaEnabled,
  verifyEmailMfaCode,
} from '../controllers/mfaController.js';
import { addFavorite, listFavorites, removeFavorite } from '../controllers/favoritesController.js';
import { listOwnedInGallery } from '../controllers/ownershipController.js';
import { listFeedback, submitFeedback } from '../controllers/feedbackController.js';
import { createFinanceEntry, deleteFinanceEntry, listFinanceEntries, updateFinanceEntry } from '../controllers/financeController.js';
import { createBooking, deleteBooking, listBookings, replyToBooking, updateBookingStatus } from '../controllers/bookingController.js';
import { blockDate, listAvailability, unblockDate } from '../controllers/availabilityController.js';
import { applyDiscountToCheckout, handleStripeWebhook, startCheckout } from '../controllers/stripeController.js';
import {
  countPreRegistrations,
  getGallerySettings,
  previewGalleryPricingBySlug,
  sendGalleryLaunchEmails,
  submitPreRegistrationBySlug,
  upsertGallerySettings,
} from '../controllers/galleryPricingController.js';
import { rateLimit } from './rateLimit.js';
import {
  createDiscountCode,
  deleteDiscountCode,
  listDiscountCodes,
  previewDiscount,
  updateDiscountCode,
} from '../controllers/discountController.js';
import {
  attachGuestPurchases,
  authorizePurchaseDownload,
  authorizePurchaseZip,
  getPurchaseDetail,
  getUserPurchaseHistory,
  redeemPurchaseCredit,
  downloadPhotoWithCredit,
} from '../controllers/purchaseController.js';
import {
  createRefundRequest,
  grantDisputeCredits,
  issueRefund,
  listMyRefundRequests,
  listRefundConsole,
  listRefundRequests,
  recordOfflinePayment,
  updateRefundRequest,
} from '../controllers/refundController.js';

/**
 * Feeds client-zip one file at a time instead of all of them at once.
 *
 * `Promise.all(files.map(fetch))` opened every archive simultaneously and
 * held them all in memory before a single byte was zipped. A gallery of
 * nineteen 60–110MB originals is ~1.5GB, which is far past what a Worker
 * gets — the request died mid-stream and the browser saved the empty body
 * as a 0-byte ZIP. Yielding lazily means only the file currently being
 * compressed is in flight, so the size of the order stops mattering.
 *
 * A failed archive fetch throws rather than being skipped: a ZIP that
 * silently omits photos someone paid for is worse than an error they can
 * act on.
 */
async function* streamArchives(files) {
  for (const { downloadUrl, filename } of files) {
    const response = await fetch(downloadUrl);
    if (!response.ok || !response.body) {
      throw Object.assign(
        new Error(`Could not read "${filename || 'a photo'}" from storage (${response.status}).`),
        { status: 502 }
      );
    }
    yield { input: response, name: filename || 'photo.jpg' };
  }
}

/** The ZIP response for an already-authorized list of files. */
function zipResponseFor(files, zipFilename) {
  if (!files.length) {
    throw Object.assign(new Error('There are no files to put in this ZIP.'), { status: 404 });
  }
  const zipped = downloadZip(streamArchives(files));
  const headers = new Headers(zipped.headers);
  const name = String(zipFilename || 'photos').replace(/["\r\n]/g, '').trim() || 'photos';
  headers.set('Content-Disposition', `attachment; filename="${name}.zip"`);
  return new Response(zipped.body, { headers });
}

function jsonError(c, err, fallback = 500) {
  const status = err.status || fallback;
  return c.json({
    error: err.message || 'Unexpected error',
    ...(err.code ? { code: err.code } : {}),
    ...(err.balance !== undefined ? { balance: err.balance } : {}),
  }, status);
}

function bearerToken(c) {
  const header = c.req.header('Authorization') || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7);
}

function clientIpAddress(c) {
  const forwarded = c.req.header('X-Forwarded-For') || c.req.header('x-forwarded-for') || '';
  const firstForwarded = forwarded.split(',')[0]?.trim();
  return firstForwarded || c.req.header('CF-Connecting-IP') || c.req.header('X-Real-IP') || null;
}

/**
 * Shared API app for local Node server and Cloudflare Pages Functions.
 */
export function createApiApp(getEnv) {
  const app = new Hono().basePath('/api');

  const ALLOWED_ORIGINS = [
    'https://editgenlx.com',
    'https://www.editgenlx.com',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ];

  // Cloudflare Pages preview deploys each get their own random
  // "<hash>.editgenlx.pages.dev" subdomain, so the production domain alone
  // wouldn't cover them — allow the whole *.editgenlx.pages.dev family.
  function isAllowedOrigin(origin) {
    if (!origin) return false;
    if (ALLOWED_ORIGINS.includes(origin)) return true;
    try {
      const host = new URL(origin).hostname;
      return host === 'editgenlx.pages.dev' || host.endsWith('.editgenlx.pages.dev');
    } catch {
      return false;
    }
  }

  app.use('*', cors({
    origin: (origin) => (isAllowedOrigin(origin) ? origin : null),
    allowMethods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'X-Upload-Key', 'X-Upload-Bucket', 'X-View-Password'],
  }));

  // Slows down guessing attacks against gallery view-passwords/claim PINs
  // (a 6-digit PIN is only 1M combinations) and spam against public write
  // endpoints. See rateLimit.js for what this does and doesn't protect against.
  const guessLimiter = rateLimit({
    max: 15,
    windowMs: 60_000,
    keyFn: (c) => `guess:${clientIpAddress(c) || 'anon'}:${c.req.param('slug') || ''}`,
  });
  const writeLimiter = rateLimit({
    max: 8,
    windowMs: 60_000,
    keyFn: (c) => `write:${clientIpAddress(c) || 'anon'}:${new URL(c.req.url).pathname}`,
  });

  app.get('/health', (c) => c.json({ ok: true, service: 'editgenlx-api' }));

  // ---- Email second factor ----
  // These three are the only authenticated routes that skip the MFA gate in
  // getAuthedUser: clearing the gate can't require having already cleared it.
  const mfaLimiter = rateLimit({
    max: 10,
    windowMs: 300_000,
    keyFn: (c) => `mfa:${clientIpAddress(c) || 'anon'}`,
  });

  app.post('/mfa/email/send', mfaLimiter, async (c) => {
    try {
      const env = getEnv();
      const token = bearerToken(c);
      const user = await getAuthedUser(env, token, clientIpAddress(c), { skipMfaGate: true });
      const body = await c.req.json().catch(() => ({}));
      const result = await sendEmailMfaCode(env, user, await sessionKeyFor(token), {
        force: !!body.resend,
      });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/mfa/email/verify', mfaLimiter, async (c) => {
    try {
      const env = getEnv();
      const token = bearerToken(c);
      const user = await getAuthedUser(env, token, clientIpAddress(c), { skipMfaGate: true });
      const body = await c.req.json();
      const result = await verifyEmailMfaCode(env, user, await sessionKeyFor(token), body.code);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Turning it ON is gated like any other setting; turning it OFF is too,
  // which is deliberate — a session that hasn't cleared MFA must not be able
  // to switch MFA off.
  app.put('/mfa/email', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c), clientIpAddress(c));
      const body = await c.req.json();
      const result = await setEmailMfaEnabled(env, user.id, body.enabled);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Admin help desk (account lookup, support actions, moderation) ----
  const adminOnly = (c) => verifyAdminUser(getEnv(), bearerToken(c), clientIpAddress(c));

  app.get('/admin/users', async (c) => {
    try {
      await adminOnly(c);
      const result = await searchUsers(getEnv(), c.req.query('q'));
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Query params rather than a path id: half the people an admin looks up are
  // guest buyers who have only ever been an email address.
  app.get('/admin/users/detail', async (c) => {
    try {
      await adminOnly(c);
      const detail = await getUserDetail(getEnv(), {
        userId: c.req.query('userId') || null,
        email: c.req.query('email') || null,
      });
      return c.json(detail);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/admin/users/password-reset', async (c) => {
    try {
      await adminOnly(c);
      const body = await c.req.json();
      const result = await sendPasswordReset(getEnv(), { userId: body?.userId, email: body?.email });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/admin/users/password', async (c) => {
    try {
      await adminOnly(c);
      const body = await c.req.json();
      if (!body?.userId) throw Object.assign(new Error('An account is required to set a password.'), { status: 400 });
      const result = await setUserPassword(getEnv(), body.userId, body.password);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/admin/users/email', async (c) => {
    try {
      await adminOnly(c);
      const body = await c.req.json();
      if (!body?.userId) throw Object.assign(new Error('An account is required to change an email.'), { status: 400 });
      const result = await updateUserEmail(getEnv(), body.userId, body.email);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/admin/users/confirm-email', async (c) => {
    try {
      await adminOnly(c);
      const body = await c.req.json();
      if (!body?.userId) throw Object.assign(new Error('An account is required.'), { status: 400 });
      const result = await confirmUserEmail(getEnv(), body.userId);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/admin/users/mfa-reset', async (c) => {
    try {
      await adminOnly(c);
      const body = await c.req.json();
      if (!body?.userId) throw Object.assign(new Error('An account is required.'), { status: 400 });
      const result = await clearMfaFactors(getEnv(), body.userId);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/admin/users/credits', async (c) => {
    try {
      await adminOnly(c);
      const body = await c.req.json();
      if (!body?.userId) throw Object.assign(new Error('An account is required to hold credits.'), { status: 400 });
      const result = await adjustCredits(getEnv(), body.userId, body.delta, body.reason);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/admin/users/ban', async (c) => {
    try {
      const adminUser = await adminOnly(c);
      const body = await c.req.json();
      const result = await banIdentity(getEnv(), adminUser, {
        userId: body?.userId || null,
        email: body?.email || null,
        phone: body?.phone || null,
        ip: body?.ip || null,
        reason: body?.reason,
        expiresAt: body?.expiresAt || null,
        scopes: Array.isArray(body?.scopes) ? body.scopes : [],
      });
      return c.json({ ok: true, ...result });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/admin/users/unban', async (c) => {
    try {
      await adminOnly(c);
      const body = await c.req.json();
      const result = await liftBans(getEnv(), {
        banId: body?.banId || null,
        userId: body?.userId || null,
        email: body?.email || null,
      });
      return c.json({ ok: true, ...result });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Galleries ----
  app.get('/galleries', async (c) => {
    try {
      const env = getEnv();
      const includeAll = c.req.query('all') === '1';
      const status = c.req.query('status') || 'online';

      if (includeAll) {
        await verifyAdminUser(env, bearerToken(c), clientIpAddress(c));
      }

      const galleries = await listGalleries(env, {
        status,
        includeAll,
      });
      return c.json({ galleries });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/galleries', async (c) => {
    try {
      const env = getEnv();
      const user = await verifyAdminUser(env, bearerToken(c), clientIpAddress(c));
      const body = await c.req.json();
      const gallery = await createGallery(env, body, user.id);
      return c.json({ gallery }, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Registered before /galleries/:id so this static path can't be
  // swallowed by the :id param route.
  app.patch('/galleries/featured-order', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const galleries = await reorderFeaturedGalleries(env, body.galleryIds);
      return c.json({ galleries });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.patch('/galleries/:id', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const gallery = await updateGallery(env, c.req.param('id'), body);
      return c.json({ gallery });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.delete('/galleries/:id', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const result = await deleteGallery(env, c.req.param('id'));
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.get('/galleries/by-id/:id', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const gallery = await getGalleryById(env, c.req.param('id'));
      return c.json({ gallery });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.get('/galleries/by-id/:id/photos', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const photos = await listGalleryPhotos(env, c.req.param('id'));
      return c.json({ photos });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Admin-only: photo display order is a curation decision, not something
  // the client who claimed the gallery can change themselves.
  app.patch('/galleries/by-id/:id/photos/reorder', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const photos = await reorderGalleryPhotos(env, c.req.param('id'), body.photoIds);
      return c.json({ photos });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Admin: bulk-assign photos to sections ("West", "Halftime", …), which the
  // public gallery turns into filter chips.
  app.patch('/galleries/by-id/:id/photos/sections', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const result = await setPhotoSections(env, c.req.param('id'), {
        photoIds: body.photoIds,
        sections: body.sections,
        mode: body.mode || 'add',
      });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Admin-only: permanently removes a single photo (storage + DB row) from
  // a gallery, separate from deleting the whole gallery.
  app.delete('/photos/:id', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const result = await deletePhoto(env, c.req.param('id'));
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Registered ahead of '/galleries/:slug' — Hono matches in declaration
  // order, so a literal path has to come before the parameterised one.
  app.get('/galleries/slug-available', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const result = await isSlugAvailable(env, c.req.query('slug') || '', c.req.query('exceptId') || null);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Feeds the "you've used these before" dropdowns on the gallery form, so
  // the same sport doesn't end up spelled three ways across a season.
  app.get('/galleries/suggestions', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const suggestions = await listGallerySuggestions(env);
      return c.json(suggestions);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.get('/galleries/:slug', guessLimiter, async (c) => {
    try {
      const env = getEnv();
      const gallery = await getGalleryBySlug(env, c.req.param('slug'));
      if (!gallery) return c.json({ error: 'Gallery not found' }, 404);

      const token = bearerToken(c);
      let isAdmin = false;
      let authedUser = null;
      if (token) {
        try {
          await verifyAdminUser(env, token, clientIpAddress(c));
          isAdmin = true;
        } catch {
          authedUser = await getAuthedUser(env, token).catch(() => null);
        }
      }
      const isOwner = !!authedUser && gallery.claimed_by_user_id === authedUser.id;

      if (gallery.status !== 'online') {
        let allowed = isAdmin || isOwner;
        if (!allowed && authedUser) {
          allowed = await userHasGalleryAccess(env, authedUser, gallery.id, gallery.claimed_by_user_id);
        }
        if (!allowed) return c.json({ error: 'Gallery not available' }, 404);
      }

      const {
        claimed_by_user_id, claimed_by_email, claimed_by_username, access_pin, access_pin_expires_at,
        view_password, download_limit, download_count, ...publicGallery
      } = gallery;
      void claimed_by_user_id;
      void access_pin;
      void access_pin_expires_at;

      // A password-locked gallery hands back only enough to render the lock
      // screen. The photos, the description, even the title stay server-side
      // until the viewer proves they were given the password — otherwise the
      // lock would be decoration over a payload anyone could read.
      const unlocked = isAdmin || isOwner || viewPasswordMatches(gallery, c.req.header('X-View-Password'));
      if (!unlocked) {
        // `locked` means "you are looking at the lock screen"; `view_locked`
        // below means "this gallery has a password set" and is true even once
        // you're through it. Two different questions, two different flags.
        return c.json({
          gallery: {
            id: gallery.id,
            slug: gallery.slug,
            locked: true,
            view_locked: true,
            photos: [],
          },
        });
      }

      const responseGallery = isAdmin || isOwner
        ? { ...publicGallery, view_locked: !!view_password, claimed_by_email, claimed_by_username, download_limit, download_count }
        : { ...publicGallery, view_locked: !!view_password };
      return c.json({ gallery: responseGallery });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/galleries/:id/pin', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const gallery = await generateGalleryPin(env, c.req.param('id'));
      return c.json({ gallery });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/galleries/:id/notify-ready', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const result = await notifyGalleryReady(env, c.req.param('id'), {
        email: body?.email,
        message: body?.message,
      });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Early-bird / launch-window gallery pricing ----
  // Public, addressed by slug (like every other visitor-facing gallery
  // route) rather than id: a pre-registration page is shared and visited
  // before the gallery is public, so a visitor only ever has the slug, not
  // an admin-fetched UUID. Current price + tier for the "buy full gallery"
  // offer — not authoritative, startCheckout in stripeController.js
  // recomputes this itself at charge time.
  app.get('/galleries/:slug/pricing', async (c) => {
    try {
      const env = getEnv();
      const result = await previewGalleryPricingBySlug(env, c.req.param('slug'), c.req.query('email') || null);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Public: unlocks early-bird pricing for this gallery. Rate-limited like
  // the other public write endpoints — see writeLimiter in rateLimit.js.
  app.post('/galleries/:slug/pre-register', writeLimiter, async (c) => {
    try {
      const env = getEnv();
      const body = await c.req.json();
      // Optional auth: works signed out (guest registration, unchanged), but
      // when a session is present it's verified here and the resulting
      // account id — never anything the client claims — is what gets linked.
      const token = bearerToken(c);
      const user = token ? await getAuthedUser(env, token, clientIpAddress(c)).catch(() => null) : null;
      const result = await submitPreRegistrationBySlug(env, c.req.param('slug'), body?.email, user?.id || null);
      return c.json(result, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Admin: this gallery's current pricing schedule, if any — for the
  // dashboard to pre-fill the settings form when it's re-opened.
  app.get('/galleries/:id/pricing-settings', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const settings = await getGallerySettings(env, c.req.param('id'));
      return c.json({ settings });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Admin: set/update this gallery's pricing schedule.
  app.put('/galleries/:id/pricing-settings', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const settings = await upsertGallerySettings(env, c.req.param('id'), body);
      return c.json({ settings });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Admin: how many emails have pre-registered, for the dashboard.
  app.get('/galleries/:id/pre-registrations/count', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const count = await countPreRegistrations(env, c.req.param('id'));
      return c.json({ count });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Admin: one-click "it's live" blast to everyone who pre-registered.
  app.post('/galleries/:id/launch-emails', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const result = await sendGalleryLaunchEmails(env, c.req.param('id'));
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/galleries/:slug/claim', guessLimiter, async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const body = await c.req.json();
      const gallery = await claimGalleryBySlug(env, c.req.param('slug'), body.pin, user);
      return c.json({ gallery });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // No existing account required: the client proves ownership with the
  // emailed PIN and sets their own password in the same step.
  app.post('/galleries/:slug/claim-with-password', guessLimiter, async (c) => {
    try {
      const env = getEnv();
      const body = await c.req.json();
      const result = await claimGalleryWithPassword(env, c.req.param('slug'), {
        pin: body.pin,
        email: body.email,
        password: body.password,
      });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Auto-expiry: the gallery's claimed owner (or an admin) sets when it
  // should automatically go offline — never deletes anything.
  app.patch('/galleries/:id/expiration', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const isAdmin = await isUserAdmin(env, user);
      await assertCanManageSharing(env, c.req.param('id'), user, isAdmin);
      const body = await c.req.json();
      const gallery = await setGalleryExpiration(env, c.req.param('id'), body.expires_at || null);
      return c.json({ gallery });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Gallery design: public/private, cover + hero photo, grid layout, guest
  // access. Owner or admin — `featured` only ever applies for admins.
  app.patch('/galleries/:id/design', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const isAdmin = await isUserAdmin(env, user);
      await assertCanManageSharing(env, c.req.param('id'), user, isAdmin);
      const body = await c.req.json();
      const gallery = await updateGalleryDesign(env, c.req.param('id'), body, isAdmin);
      return c.json({ gallery });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Feedback ----
  app.post('/galleries/:id/feedback', async (c) => {
    try {
      const env = getEnv();
      const token = bearerToken(c);
      const authedUser = token ? await getAuthedUser(env, token).catch(() => null) : null;
      const body = await c.req.json();
      const feedback = await submitFeedback(env, c.req.param('id'), {
        userId: authedUser?.id || null,
        name: body.name,
        email: body.email,
        message: body.message,
        rating: body.rating,
      });
      return c.json({ feedback }, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.get('/galleries/:id/feedback', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const isAdmin = await isUserAdmin(env, user);
      await assertCanManageSharing(env, c.req.param('id'), user, isAdmin);
      const feedback = await listFeedback(env, c.req.param('id'));
      return c.json({ feedback });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Favorites ----
  // Which photos in this gallery the caller already owns outright, so the
  // gallery can grey them out and drop them from the price. Auth optional: a
  // guest with no session simply owns nothing we can identify.
  app.get('/galleries/:id/owned', async (c) => {
    try {
      const env = getEnv();
      const token = bearerToken(c);
      const user = token ? await getAuthedUser(env, token).catch(() => null) : null;
      const photoIds = await listOwnedInGallery(env, c.req.param('id'), {
        userId: user?.id || null,
        email: user?.email || null,
      });
      return c.json({ photoIds });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.get('/galleries/:id/favorites', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const photoIds = await listFavorites(env, user.id, c.req.param('id'));
      return c.json({ photoIds });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/photos/:id/favorite', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const result = await addFavorite(env, user.id, c.req.param('id'));
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.delete('/photos/:id/favorite', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const result = await removeFavorite(env, user.id, c.req.param('id'));
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Current user (account dashboard) ----
  app.get('/me', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c), clientIpAddress(c));
      const [profile, isAdmin] = await Promise.all([
        getMyProfile(env, user),
        isUserAdmin(env, user),
      ]);
      return c.json({ profile: { ...profile, isAdmin } });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.patch('/me', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c), clientIpAddress(c));
      const body = await c.req.json();
      const profile = await updateMyProfile(env, user, body);
      return c.json({ profile });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.get('/me/galleries', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c), clientIpAddress(c));
      const galleries = await listMyGalleries(env, user);
      return c.json({ galleries });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Gallery sharing (client-managed share links + email invites) ----
  app.get('/galleries/:id/share-links', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const isAdmin = await isUserAdmin(env, user);
      await assertCanManageSharing(env, c.req.param('id'), user, isAdmin);
      const shares = await listShareLinks(env, c.req.param('id'));
      return c.json({ shares });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/galleries/:id/share-links', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const isAdmin = await isUserAdmin(env, user);
      await assertCanManageSharing(env, c.req.param('id'), user, isAdmin);
      const body = await c.req.json();
      const share = await createShareLink(env, {
        galleryId: c.req.param('id'),
        userId: user.id,
        accessType: body.accessType || 'full',
        photoIds: body.photoIds || null,
        expiresInDays: body.expiresInDays || null,
        maxViews: body.maxViews || null,
        label: body.label || null,
      });
      return c.json({ share }, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.delete('/galleries/:id/share-links/:shareId', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const isAdmin = await isUserAdmin(env, user);
      await assertCanManageSharing(env, c.req.param('id'), user, isAdmin);
      const share = await revokeShareLink(env, c.req.param('shareId'), c.req.param('id'));
      return c.json({ share });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.get('/galleries/:id/access', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const isAdmin = await isUserAdmin(env, user);
      await assertCanManageSharing(env, c.req.param('id'), user, isAdmin);
      const access = await listAccessGrants(env, c.req.param('id'));
      return c.json({ access });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/galleries/:id/invite', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const isAdmin = await isUserAdmin(env, user);
      await assertCanManageSharing(env, c.req.param('id'), user, isAdmin);
      const body = await c.req.json();
      const access = await inviteByEmail(env, {
        galleryId: c.req.param('id'),
        email: body.email,
        accessType: body.accessType || 'full',
        photoIds: body.photoIds || null,
        expiresInDays: body.expiresInDays || null,
      });
      return c.json({ access }, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.delete('/galleries/:id/access/:accessId', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const isAdmin = await isUserAdmin(env, user);
      await assertCanManageSharing(env, c.req.param('id'), user, isAdmin);
      const result = await revokeAccessGrant(env, c.req.param('accessId'), c.req.param('id'));
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Public share-link resolution (no auth) ----
  app.get('/shared/:token', async (c) => {
    try {
      const env = getEnv();
      const result = await resolveSharedGallery(env, c.req.param('token'));
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Storage / uploads ----
  app.post('/storage', async (c) => {
    try {
      const env = getEnv();
      const body = await c.req.json();
      const { action } = body;

      if (action === 'getDualUploadUrls') {
        await verifyAdminUser(env, bearerToken(c));
        const result = await createDualUploadUrls(env, {
          galleryId: body.galleryId,
          filename: body.filename,
          previewContentType: body.previewContentType || 'image/jpeg',
          archiveContentType: body.archiveContentType || body.fileType || 'application/octet-stream',
          uniqueId: body.uniqueId,
        });
        return c.json(result);
      }

      if (action === 'getUploadUrl' || action === 'getDownloadUrl') {
        // Both mint a signed URL straight to a bucket key with no ownership
        // check of their own — admin-only, same as getDualUploadUrls above.
        await verifyAdminUser(env, bearerToken(c));
        const result = await createSignedUrl(env, body);
        return c.json(result);
      }

      if (action === 'getBannerUploadUrl') {
        await verifyAdminUser(env, bearerToken(c));
        const result = await createBannerUploadUrl(env, {
          galleryId: body.galleryId,
          filename: body.filename,
          contentType: body.contentType,
        });
        return c.json(result);
      }

      if (action === 'getArchiveDownloadUrl') {
        const { userId, email } = await resolveDownloadIdentity(env, c);
        const result = await authorizePhotoDownload(env, {
          photoId: body.photoId,
          accessPin: body.accessPin,
          guestPassword: body.guestPassword || null,
          userId,
          email,
          shareToken: body.shareToken || null,
        });
        return c.json(result);
      }

      return c.json({ error: 'Invalid action' }, 400);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  /**
   * Same-origin pass-through for a file the caller was already handed a URL
   * for.
   *
   * The archive CDN (media.editgenlx.com) answers with no
   * `Access-Control-Allow-Origin`, so a browser `fetch()` of a signed
   * download URL is blocked outright. The download helper's last resort was
   * an anchor pointing straight at the storage URL — and because the
   * `download` attribute is ignored cross-origin, the browser navigated to
   * it instead: a new tab, and a file saved under its raw storage key rather
   * than the photo's name.
   *
   * This grants no access that the caller didn't already have: it forwards
   * only to our own storage hosts, and those URLs are what the authorized
   * download endpoints just issued. What it adds is a same-origin response
   * the browser will hand to `fetch()`, and a Content-Disposition carrying
   * the real filename. Streamed, never buffered — these are 100MB+ files.
   */
  app.get('/downloads/proxy', async (c) => {
    try {
      const env = getEnv();
      const target = c.req.query('url') || '';
      const filename = (c.req.query('filename') || 'photo').replace(/["\r\n]/g, '');

      const allowedHosts = [env.R2_PUBLIC_BASE_URL, env.B2_ENDPOINT]
        .map((base) => {
          try {
            return new URL(base).host;
          } catch {
            return null;
          }
        })
        .filter(Boolean);

      let host;
      try {
        host = new URL(target).host;
      } catch {
        return c.json({ error: 'A valid url is required' }, 400);
      }
      if (!allowedHosts.includes(host)) {
        return c.json({ error: 'That host cannot be proxied' }, 403);
      }

      const upstream = await fetch(target);
      if (!upstream.ok || !upstream.body) {
        return c.json({ error: `Storage returned ${upstream.status}` }, 502);
      }

      return new Response(upstream.body, {
        headers: {
          'Content-Type': upstream.headers.get('Content-Type') || 'application/octet-stream',
          ...(upstream.headers.get('Content-Length')
            ? { 'Content-Length': upstream.headers.get('Content-Length') }
            : {}),
          'Content-Disposition': `attachment; filename="${filename}"`,
        },
      });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Server-forwarded binary upload — avoids needing R2/B2 bucket CORS rules
  // for local development, since the browser only ever talks to this API.
  app.put('/storage/proxy-upload', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const bucket = c.req.header('X-Upload-Bucket');
      const key = c.req.header('X-Upload-Key');
      const contentType = c.req.header('Content-Type');
      const body = new Uint8Array(await c.req.arrayBuffer());
      const result = await proxyUploadObject(env, { bucket, key: decodeURIComponent(key || ''), contentType, body });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Finance (admin-only income/expense ledger) ----
  app.get('/finance', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const entries = await listFinanceEntries(env);
      return c.json({ entries });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/finance', async (c) => {
    try {
      const env = getEnv();
      const user = await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const entry = await createFinanceEntry(env, user.id, body);
      return c.json({ entry }, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.patch('/finance/:id', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const entry = await updateFinanceEntry(env, c.req.param('id'), body);
      return c.json({ entry });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.delete('/finance/:id', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const result = await deleteFinanceEntry(env, c.req.param('id'));
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Availability (public calendar + admin blackout dates) ----
  app.get('/availability', async (c) => {
    try {
      const env = getEnv();
      const result = await listAvailability(env, {
        from: c.req.query('from'),
        to: c.req.query('to'),
      });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/availability', async (c) => {
    try {
      const env = getEnv();
      const user = await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const block = await blockDate(env, {
        date: body.date,
        reason: body.reason || null,
        userId: user.id,
      });
      return c.json({ block }, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.delete('/availability/:date', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const result = await unblockDate(env, c.req.param('date'));
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Bookings (public request form + admin management) ----
  app.post('/bookings', writeLimiter, async (c) => {
    try {
      const env = getEnv();
      const body = await c.req.json();
      const booking = await createBooking(env, body);
      return c.json({ booking }, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.get('/bookings', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const bookings = await listBookings(env);
      return c.json({ bookings });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.patch('/bookings/:id', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const booking = await updateBookingStatus(env, c.req.param('id'), body.status);
      return c.json({ booking });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/bookings/:id/reply', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const booking = await replyToBooking(env, c.req.param('id'), body.message);
      return c.json({ booking });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.delete('/bookings/:id', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const result = await deleteBooking(env, c.req.param('id'));
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Checkout (Stripe) ----
  // Works signed-in or anonymously: a guest gets a permanent purchase-id
  // delivery page, a signed-in buyer gets credits on their account.
  app.post('/checkout/session', writeLimiter, async (c) => {
    try {
      const env = getEnv();
      const body = await c.req.json();
      const token = bearerToken(c);
      const user = token ? await getAuthedUser(env, token, clientIpAddress(c)).catch(() => null) : null;

      const result = await startCheckout(env, {
        productKey: body.productKey || null,
        addOnKey: body.addOnKey || null,
        photoIds: body.photoIds || null,
        galleryId: body.galleryId || null,
        bookingId: body.bookingId || null,
        email: body.email || null,
        returnPath: body.returnPath || null,
        uiMode: ['hosted', 'embedded', 'custom'].includes(body.uiMode) ? body.uiMode : 'custom',
        discountCode: body.discountCode || null,
        express: !!body.express,
        fullGallery: !!body.fullGallery,
        user,
      });
      return c.json(result, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Discount codes ----
  // Quote a code against a subtotal without creating anything. Public: the
  // buyer needs to see what a code is worth before committing to checkout.
  app.post('/discounts/preview', async (c) => {
    try {
      const env = getEnv();
      const token = bearerToken(c);
      const user = token ? await getAuthedUser(env, token, clientIpAddress(c)).catch(() => null) : null;
      const body = await c.req.json();
      const result = await previewDiscount(env, {
        code: body.code,
        subtotalCents: body.subtotalCents,
        kind: body.kind || null,
        email: body.email || null,
        user,
      });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Apply or clear a code on an order that is already mid-checkout.
  app.post('/checkout/:purchaseId/discount', async (c) => {
    try {
      const env = getEnv();
      const token = bearerToken(c);
      const user = token ? await getAuthedUser(env, token, clientIpAddress(c)).catch(() => null) : null;
      const body = await c.req.json();
      const result = await applyDiscountToCheckout(env, c.req.param('purchaseId'), {
        code: body.code || null,
        accessToken: body.accessToken || null,
        user,
      });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.get('/discounts', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const result = await listDiscountCodes(env);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/discounts', async (c) => {
    try {
      const env = getEnv();
      const user = await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const result = await createDiscountCode(env, user, body);
      return c.json(result, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.patch('/discounts/:id', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const result = await updateDiscountCode(env, c.req.param('id'), body);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.delete('/discounts/:id', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const result = await deleteDiscountCode(env, c.req.param('id'));
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Stripe webhook — the ONLY thing that marks a purchase paid. The raw body
  // text is required verbatim for signature verification, so this must not
  // go through c.req.json().
  app.post('/stripe/webhook', async (c) => {
    try {
      const env = getEnv();
      const rawBody = await c.req.text();
      const result = await handleStripeWebhook(env, rawBody, c.req.header('stripe-signature'));
      return c.json(result);
    } catch (err) {
      // 400 tells Stripe not to retry a body it can never verify; anything
      // else (a transient DB error) returns 500 so Stripe retries.
      console.error('[stripe] webhook error:', err.message);
      return jsonError(c, err);
    }
  });

  // ---- Purchases: guest delivery page + registered-user history ----
  // Same path serves both: a purchase UUID resolves to that order's
  // downloads, and a signed-in user's own id resolves to their history.
  app.get('/purchases/:id', async (c) => {
    try {
      const env = getEnv();
      const id = c.req.param('id');
      const token = bearerToken(c);
      const user = token ? await getAuthedUser(env, token).catch(() => null) : null;

      if (user && user.id === id) {
        await attachGuestPurchases(env, user);
        const history = await getUserPurchaseHistory(env, user);
        return c.json({ type: 'history', ...history });
      }

      const isAdmin = user ? await isUserAdmin(env, user) : false;
      const detail = await getPurchaseDetail(env, id, {
        token: c.req.query('token') || null,
        userId: user?.id || null,
        isAdmin,
      });
      return c.json({ type: 'purchase', ...detail });
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.post('/purchases/:id/download', async (c) => {
    try {
      const env = getEnv();
      const body = await c.req.json();
      const token = bearerToken(c);
      const user = token ? await getAuthedUser(env, token).catch(() => null) : null;
      const result = await authorizePurchaseDownload(env, c.req.param('id'), body.photoId, {
        token: body.token || c.req.query('token') || null,
        userId: user?.id || null,
      });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Everything an order entitles, as a single ZIP. Authorized by the order's
  // access token, so it works for a guest who has no account at all.
  app.post('/purchases/:id/zip', async (c) => {
    try {
      const env = getEnv();
      const body = await c.req.json().catch(() => ({}));
      const token = bearerToken(c);
      const user = token ? await getAuthedUser(env, token).catch(() => null) : null;

      const { files, purchase } = await authorizePurchaseZip(env, c.req.param('id'), {
        token: body.token || c.req.query('token') || null,
        userId: user?.id || null,
      });

      return zipResponseFor(files, body.zipFilename || purchase.product_name);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Guest spends one of a bundle's remaining downloads on a chosen photo.
  app.post('/purchases/:id/redeem', async (c) => {
    try {
      const env = getEnv();
      const body = await c.req.json();
      const token = bearerToken(c);
      const user = token ? await getAuthedUser(env, token).catch(() => null) : null;
      const result = await redeemPurchaseCredit(env, c.req.param('id'), body.photoId, {
        token: body.token || c.req.query('token') || null,
        userId: user?.id || null,
      });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.get('/me/purchases', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      await attachGuestPurchases(env, user);
      const history = await getUserPurchaseHistory(env, user);
      return c.json(history);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Spend one account credit on a photo, then hand back the download URL.
  app.post('/downloads/credit', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const body = await c.req.json();
      // Spend-and-serve is one operation: see downloadPhotoWithCredit for why
      // the two halves can't sensibly be split at this level.
      const result = await downloadPhotoWithCredit(env, user, body.photoId);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Refunds (admin) + refund requests (client-facing) ----
  // Everything the admin Refunds view reads, in one call.
  app.get('/refunds/console', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const result = await listRefundConsole(env, {
        query: c.req.query('q') || '',
        status: c.req.query('status') || 'all',
      });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Issues a refund — a Stripe reversal, or a record of cash/check/transfer
  // handed back outside the platform.
  app.post('/refunds', async (c) => {
    try {
      const env = getEnv();
      const user = await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const result = await issueRefund(env, user, body);
      return c.json(result, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // The photo-quality remedy: universal download credits, no money moved.
  app.post('/refunds/credits', async (c) => {
    try {
      const env = getEnv();
      const user = await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const result = await grantDisputeCredits(env, user, body);
      return c.json(result, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Records money taken outside Stripe, so a cash sale is a refundable order.
  app.post('/payments/offline', async (c) => {
    try {
      const env = getEnv();
      const user = await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const result = await recordOfflinePayment(env, user, body);
      return c.json(result, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.get('/refund-requests', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const result = await listRefundRequests(env, { status: c.req.query('status') || 'all' });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.patch('/refund-requests/:id', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const result = await updateRefundRequest(env, c.req.param('id'), body);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Client-side intake. Auth is optional: a guest who bought without an
  // account files against their order id and the email that bought it.
  app.post('/refund-requests', async (c) => {
    try {
      const env = getEnv();
      const token = bearerToken(c);
      const user = token ? await getAuthedUser(env, token).catch(() => null) : null;
      const body = await c.req.json();
      const result = await createRefundRequest(env, user, body);
      return c.json(result, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  app.get('/me/refund-requests', async (c) => {
    try {
      const env = getEnv();
      const user = await getAuthedUser(env, bearerToken(c));
      const result = await listMyRefundRequests(env, user);
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Photo metadata registration ----
  app.post('/photos', async (c) => {
    try {
      const env = getEnv();
      await verifyAdminUser(env, bearerToken(c));
      const body = await c.req.json();
      const photos = await registerPhotos(env, {
        galleryId: body.galleryId,
        photos: body.photos,
      });
      return c.json({ photos }, 201);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // ---- Secure download ----
  app.post('/downloads', guessLimiter, async (c) => {
    try {
      const env = getEnv();
      const body = await c.req.json();
      const { userId, email } = await resolveDownloadIdentity(env, c);

      const result = await authorizePhotoDownload(env, {
        photoId: body.photoId,
        accessPin: body.accessPin,
        guestPassword: body.guestPassword || null,
        userId,
        email,
        shareToken: body.shareToken || null,
      });
      return c.json(result);
    } catch (err) {
      return jsonError(c, err);
    }
  });

  // Bundles several authorized photos into a ZIP, fetched and assembled
  // server-to-server so the browser never needs bucket-level CORS to read
  // the B2 response bodies (only same-origin `fetch`s of our own API).
  app.post('/downloads/zip', guessLimiter, async (c) => {
    try {
      const env = getEnv();
      const body = await c.req.json();
      const photoIds = Array.isArray(body.photoIds) ? body.photoIds.filter(Boolean) : [];
      if (!photoIds.length) {
        return c.json({ error: 'photoIds is required' }, 400);
      }

      const { userId, email } = await resolveDownloadIdentity(env, c);

      const authorized = await Promise.all(
        photoIds.map((photoId) =>
          authorizePhotoDownload(env, {
            photoId,
            accessPin: body.accessPin,
            guestPassword: body.guestPassword || null,
            userId,
            email,
            shareToken: body.shareToken || null,
          })
        )
      );

      return zipResponseFor(authorized, body.zipFilename || 'gallery');
    } catch (err) {
      return jsonError(c, err);
    }
  });

  return app;
}

// Identity here must only ever come from a verified Supabase session — never
// from client-supplied body.userId/body.email, which anyone could set to
// impersonate another client and pull their private/paid photos by email
// alone. PIN/guestPassword/shareToken-based downloads remain valid without
// a session; those checks don't depend on this identity.
async function resolveDownloadIdentity(env, c) {
  let userId = null;
  let email = null;

  const token = bearerToken(c);
  if (token) {
    try {
      const { getSupabaseAdmin } = await import('../config/supabase.js');
      const supabase = getSupabaseAdmin(env);
      const { data: { user } } = await supabase.auth.getUser(token);
      if (user) {
        userId = user.id;
        email = user.email || null;
      }
    } catch {
      // PIN-only downloads remain valid without a session
    }
  }

  return { userId, email };
}
