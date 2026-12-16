import { supabase } from "./supabase.js";
// Empty means same origin (Cloudflare Pages Functions under /api). Every path below already
// starts with /api, so a trailing /api on the setting is dropped.
export const API_BASE = (import.meta.env.VITE_API_BASE || "").replace(/\/$/, "").replace(/\/api$/, "");
async function authHeaders() {
  let {
      data: { session: e },
    } = await supabase.auth.getSession(),
    t = {
      "Content-Type": "application/json",
    };
  return (e?.access_token && (t.Authorization = `Bearer ${e.access_token}`), t);
}
export async function getAccessToken() {
  let {
    data: { session: e },
  } = await supabase.auth.getSession();
  return e?.access_token || null;
}
async function request(e, t = {}) {
  let n = await fetch(`${API_BASE}${e}`, t),
    r = await n.json().catch(() => ({}));
  if (!n.ok) {
    let e = Error(r.error || `Request failed (${n.status})`);
    throw ((e.status = n.status), (e.code = r.code), (e.balance = r.balance), e);
  }
  return r;
}
export async function listGalleries({ all: e = false, status: t = "online" } = {}) {
  let n = new URLSearchParams();
  e ? n.set("all", "1") : n.set("status", t);
  let r = e
    ? await authHeaders()
    : {
        "Content-Type": "application/json",
      };
  return request(`/api/galleries?${n}`, {
    headers: r,
  });
}
export async function searchUsers(e) {
  return request(`/api/admin/users?q=${encodeURIComponent(e)}`, {
    headers: await authHeaders(),
  });
}
export async function getUserDetail({ userId: e = null, email: t = null } = {}) {
  let n = new URLSearchParams();
  return (
    e && n.set("userId", e),
    t && n.set("email", t),
    request(`/api/admin/users/detail?${n}`, {
      headers: await authHeaders(),
    })
  );
}
async function adminUserAction(e, t) {
  return request(`/api/admin/users/${e}`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(t),
  });
}
export const adminSendPasswordReset = (e) => adminUserAction("password-reset", e);
export const adminSetPassword = (e) => adminUserAction("password", e);
export const adminSetEmail = (e) => adminUserAction("email", e);
export const adminConfirmEmail = (e) => adminUserAction("confirm-email", e);
export const adminResetMfa = (e) => adminUserAction("mfa-reset", e);
export const adminAdjustCredits = (e) => adminUserAction("credits", e);
export const adminBanUser = (e) => adminUserAction("ban", e);
export const adminUnbanUser = (e) => adminUserAction("unban", e);
export async function getGallery(e, { viewPassword: t } = {}) {
  let n = await authHeaders();
  return (
    t && (n["X-View-Password"] = t),
    request(`/api/galleries/${encodeURIComponent(e)}`, {
      headers: n,
    })
  );
}
export async function checkSlugAvailable(e, t = null) {
  let n = new URLSearchParams({
    slug: e,
  });
  return (
    t && n.set("exceptId", t),
    request(`/api/galleries/slug-available?${n}`, {
      headers: await authHeaders(),
    })
  );
}
export async function getGallerySuggestions() {
  return request("/api/galleries/suggestions", {
    headers: await authHeaders(),
  });
}
export async function createGallery(e) {
  return request("/api/galleries", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(e),
  });
}
export async function updateGallery(e, t) {
  return request(`/api/galleries/${e}`, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify(t),
  });
}
export async function saveFeaturedOrder(e) {
  return request("/api/galleries/featured-order", {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify({
      galleryIds: e,
    }),
  });
}
export async function regenerateGalleryPin(e) {
  return request(`/api/galleries/${e}/pin`, {
    method: "POST",
    headers: await authHeaders(),
  });
}
export async function notifyGalleryReady(e, { email: t, message: n } = {}) {
  return request(`/api/galleries/${e}/notify-ready`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      email: t,
      message: n,
    }),
  });
}
export async function claimGallery(e, t) {
  return request(`/api/galleries/${encodeURIComponent(e)}/claim`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      pin: t,
    }),
  });
}
export async function claimGalleryWithPassword(e, { pin: t, email: n, password: r }) {
  return request(`/api/galleries/${encodeURIComponent(e)}/claim-with-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      pin: t,
      email: n,
      password: r,
    }),
  });
}
export async function updateGalleryDesign(e, t) {
  return request(`/api/galleries/${e}/design`, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify(t),
  });
}
export async function submitGalleryFeedback(e, t) {
  return request(`/api/galleries/${e}/feedback`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(t),
  });
}
export async function getGalleryFeedback(e) {
  return request(`/api/galleries/${e}/feedback`, {
    headers: await authHeaders(),
  });
}
export async function setGalleryExpiration(e, t) {
  return request(`/api/galleries/${e}/expiration`, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify({
      expires_at: t,
    }),
  });
}
export async function getGalleryFavorites(e) {
  return request(`/api/galleries/${e}/favorites`, {
    headers: await authHeaders(),
  });
}
export async function favoritePhoto(e) {
  return request(`/api/photos/${e}/favorite`, {
    method: "POST",
    headers: await authHeaders(),
  });
}
export async function unfavoritePhoto(e) {
  return request(`/api/photos/${e}/favorite`, {
    method: "DELETE",
    headers: await authHeaders(),
  });
}
export async function getGalleryPhotos(e) {
  return request(`/api/galleries/by-id/${e}/photos`, {
    headers: await authHeaders(),
  });
}
export async function reorderPhotos(e, t) {
  return request(`/api/galleries/by-id/${e}/photos/reorder`, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify({
      photoIds: t,
    }),
  });
}
export async function updatePhotoSections(e, { photoIds: t, sections: n, mode: r = "add" }) {
  return request(`/api/galleries/by-id/${e}/photos/sections`, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify({
      photoIds: t,
      sections: n,
      mode: r,
    }),
  });
}
export async function deletePhoto(e) {
  return request(`/api/photos/${e}`, {
    method: "DELETE",
    headers: await authHeaders(),
  });
}
export async function requestPhotoUpload({
  galleryId: e,
  filename: t,
  previewContentType: n,
  archiveContentType: r,
}) {
  return request("/api/storage", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      action: "getDualUploadUrls",
      galleryId: e,
      filename: t,
      previewContentType: n,
      archiveContentType: r,
    }),
  });
}
export async function addPhotos(e, t) {
  return request("/api/photos", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      galleryId: e,
      photos: t,
    }),
  });
}
export async function requestDownload({ photoId: e, accessPin: t, guestPassword: n, shareToken: r }) {
  return request("/api/downloads", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      photoId: e,
      accessPin: t,
      guestPassword: n,
      shareToken: r,
    }),
  });
}
export async function downloadZip({ photoIds: e, accessPin: t, guestPassword: n, shareToken: r, zipFilename: i }) {
  let a = await fetch(`${API_BASE}/api/downloads/zip`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      photoIds: e,
      accessPin: t,
      guestPassword: n,
      shareToken: r,
      zipFilename: i,
    }),
  });
  if (!a.ok) {
    let e = await a.json().catch(() => ({}));
    throw Error(e.error || `ZIP download failed (${a.status})`);
  }
  return a.blob();
}
async function requestUploadUrl({ galleryId: e, filename: t, contentType: n }) {
  return request("/api/storage", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      action: "getBannerUploadUrl",
      galleryId: e,
      filename: t,
      contentType: n,
    }),
  });
}
async function putFile(e, t, n) {
  let r = await fetch(e, {
    method: "PUT",
    headers: {
      "Content-Type": n || t.type || "application/octet-stream",
    },
    body: t,
  });
  if (!r.ok) throw Error(`Storage upload failed (${r.status})`);
}
// Used by `npm run dev`: storage only accepts browser uploads from the live site's address,
// so test addresses send the file through our own API instead.
async function putViaServer(bucket, key, file, contentType) {
  let headers = await authHeaders();
  headers["Content-Type"] = contentType || file.type || "application/octet-stream";
  headers["X-Upload-Bucket"] = bucket;
  headers["X-Upload-Key"] = encodeURIComponent(key);
  await request("/api/storage/proxy-upload", { method: "PUT", headers, body: file });
}
export async function uploadToBucket({ bucket: e, key: t, uploadUrl: n, file: r, contentType: i }) {
  if (import.meta.env.DEV) return putViaServer(e, t, r, i);
  return putFile(n, r, i);
}
export async function uploadGalleryImage(e, t) {
  let n = t.type || "image/jpeg",
    {
      uploadUrl: r,
      publicUrl: i,
      key: a,
    } = await requestUploadUrl({
      galleryId: e,
      filename: t.name,
      contentType: n,
    });
  return (
    await uploadToBucket({
      bucket: "r2",
      key: a,
      uploadUrl: r,
      file: t,
      contentType: n,
    }),
    i
  );
}
export async function sendEmailMfaCode({ resend: e = false } = {}) {
  return request("/api/mfa/email/send", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      resend: e,
    }),
  });
}
export async function verifyEmailMfaCode(e) {
  return request("/api/mfa/email/verify", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      code: e,
    }),
  });
}
export async function setEmailMfaEnabled(e) {
  return request("/api/mfa/email", {
    method: "PUT",
    headers: await authHeaders(),
    body: JSON.stringify({
      enabled: e,
    }),
  });
}
export async function getMe() {
  return request("/api/me", {
    headers: await authHeaders(),
  });
}
export async function updateMe(e) {
  return request("/api/me", {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify(e),
  });
}
export async function getMyGalleries() {
  return request("/api/me/galleries", {
    headers: await authHeaders(),
  });
}
export async function deleteGallery(e) {
  return request(`/api/galleries/${e}`, {
    method: "DELETE",
    headers: await authHeaders(),
  });
}
export async function listShareLinks(e) {
  return request(`/api/galleries/${e}/share-links`, {
    headers: await authHeaders(),
  });
}
export async function createShareLink(e, t) {
  return request(`/api/galleries/${e}/share-links`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(t),
  });
}
export async function deleteShareLink(e, t) {
  return request(`/api/galleries/${e}/share-links/${t}`, {
    method: "DELETE",
    headers: await authHeaders(),
  });
}
export async function listGalleryAccess(e) {
  return request(`/api/galleries/${e}/access`, {
    headers: await authHeaders(),
  });
}
export async function inviteToGallery(e, t) {
  return request(`/api/galleries/${e}/invite`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(t),
  });
}
export async function revokeGalleryAccess(e, t) {
  return request(`/api/galleries/${e}/access/${t}`, {
    method: "DELETE",
    headers: await authHeaders(),
  });
}
export async function getSharedGallery(e) {
  return request(`/api/shared/${encodeURIComponent(e)}`);
}
export async function getFinance() {
  return request("/api/finance", {
    headers: await authHeaders(),
  });
}
export async function createFinanceEntry(e) {
  return request("/api/finance", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(e),
  });
}
export async function updateFinanceEntry(e, t) {
  return request(`/api/finance/${e}`, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify(t),
  });
}
export async function deleteFinanceEntry(e) {
  return request(`/api/finance/${e}`, {
    method: "DELETE",
    headers: await authHeaders(),
  });
}
export async function createBooking(e) {
  return request("/api/bookings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(e),
  });
}
export async function listBookings() {
  return request("/api/bookings", {
    headers: await authHeaders(),
  });
}
export async function updateBookingStatus(e, t) {
  return request(`/api/bookings/${e}`, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify({
      status: t,
    }),
  });
}
export async function replyToBooking(e, t) {
  return request(`/api/bookings/${e}/reply`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      message: t,
    }),
  });
}
export async function deleteBooking(e) {
  return request(`/api/bookings/${e}`, {
    method: "DELETE",
    headers: await authHeaders(),
  });
}
export async function createCheckoutSession({
  productKey: e,
  addOnKey: t,
  photoIds: n,
  galleryId: r,
  bookingId: i,
  email: a,
  returnPath: o,
  express: s,
  fullGallery: c,
}) {
  return request("/api/checkout/session", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      productKey: e,
      addOnKey: t,
      photoIds: n,
      galleryId: r,
      bookingId: i,
      email: a,
      returnPath: o,
      express: s,
      fullGallery: c,
    }),
  });
}
export async function getGalleryPricing(e, t) {
  let n = t ? `?email=${encodeURIComponent(t)}` : "";
  return request(`/api/galleries/${encodeURIComponent(e)}/pricing${n}`);
}
export async function preRegisterForGallery(e, t) {
  return request(`/api/galleries/${encodeURIComponent(e)}/pre-register`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      email: t,
    }),
  });
}
export async function getPricingSettings(e) {
  return request(`/api/galleries/${e}/pricing-settings`, {
    headers: await authHeaders(),
  });
}
export async function savePricingSettings(e, t) {
  return request(`/api/galleries/${e}/pricing-settings`, {
    method: "PUT",
    headers: await authHeaders(),
    body: JSON.stringify(t),
  });
}
export async function getPreRegistrationCount(e) {
  return request(`/api/galleries/${e}/pre-registrations/count`, {
    headers: await authHeaders(),
  });
}
export async function sendLaunchEmails(e) {
  return request(`/api/galleries/${e}/launch-emails`, {
    method: "POST",
    headers: await authHeaders(),
  });
}
export async function getAvailability(e, t) {
  return request(
    `/api/availability?${new URLSearchParams({
      from: e,
      to: t,
    })}`,
  );
}
export async function blockDate(e, t) {
  return request("/api/availability", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      date: e,
      reason: t,
    }),
  });
}
export async function unblockDate(e) {
  return request(`/api/availability/${e}`, {
    method: "DELETE",
    headers: await authHeaders(),
  });
}
export async function getPurchase(e, t) {
  let n = t ? `?token=${encodeURIComponent(t)}` : "";
  return request(`/api/purchases/${encodeURIComponent(e)}${n}`, {
    headers: await authHeaders(),
  });
}
export async function downloadPurchasePhoto(e, t, n) {
  return request(`/api/purchases/${encodeURIComponent(e)}/download`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      photoId: t,
      token: n,
    }),
  });
}
export async function redeemCredits(e, t, n) {
  return request(`/api/purchases/${encodeURIComponent(e)}/redeem`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      photoId: t,
      token: n,
    }),
  });
}
export async function downloadWithCredit(e) {
  return request("/api/downloads/credit", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      photoId: e,
    }),
  });
}
export async function listRefundsConsole({ query: e = "", status: t = "all" } = {}) {
  let n = new URLSearchParams();
  e && n.set("q", e);
  t && t !== "all" && n.set("status", t);
  let r = n.toString();
  return request(`/api/refunds/console${r ? `?${r}` : ""}`, {
    headers: await authHeaders(),
  });
}
export async function issueRefund(e) {
  return request("/api/refunds", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(e),
  });
}
export async function refundCredits(e) {
  return request("/api/refunds/credits", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(e),
  });
}
export async function recordOfflinePayment(e) {
  return request("/api/payments/offline", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(e),
  });
}
export async function updateRefundRequest(e, t) {
  return request(`/api/refund-requests/${e}`, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify(t),
  });
}
export async function createRefundRequest(e) {
  return request("/api/refund-requests", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(e),
  });
}
export async function getMyRefundRequests() {
  return request("/api/me/refund-requests", {
    headers: await authHeaders(),
  });
}
export async function applyDiscountCode(e, { code: t, accessToken: n }) {
  return request(`/api/checkout/${encodeURIComponent(e)}/discount`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      code: t,
      accessToken: n,
    }),
  });
}
export async function listDiscounts() {
  return request("/api/discounts", {
    headers: await authHeaders(),
  });
}
export async function createDiscount(e) {
  return request("/api/discounts", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(e),
  });
}
export async function updateDiscount(e, t) {
  return request(`/api/discounts/${e}`, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify(t),
  });
}
export async function deleteDiscount(e) {
  return request(`/api/discounts/${e}`, {
    method: "DELETE",
    headers: await authHeaders(),
  });
}
export async function downloadPurchaseZip(e, { token: t, zipFilename: n } = {}) {
  let r = await fetch(`${API_BASE}/api/purchases/${encodeURIComponent(e)}/zip`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      token: t,
      zipFilename: n,
    }),
  });
  if (!r.ok) {
    let e = await r.json().catch(() => ({})),
      t = Error(e.error || `ZIP download failed (${r.status})`);
    throw ((t.status = r.status), (t.code = e.code), t);
  }
  return r.blob();
}
export async function getOwnedPhotos(e) {
  return request(`/api/galleries/${e}/owned`, {
    headers: await authHeaders(),
  });
}
// Packages shown on the home page and booking page. Public read; admin replaces the list.
export async function getPackages({ all = false } = {}) {
  return request(`/api/packages${all ? "?all=1" : ""}`, all ? { headers: await authHeaders() } : {});
}
export async function savePackages(packages) {
  return request("/api/packages", {
    method: "PUT",
    headers: await authHeaders(),
    body: JSON.stringify({ packages }),
  });
}
