import { DeleteObjectsCommand, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { buildB2PublicUrl, buildR2PublicUrl, getB2Client, getR2Client } from '../config/storage.js';
import { requireEnv } from '../lib/env.js';

// Photos only — in particular, no `image/svg+xml`, which browsers execute
// inline script for when the file is opened directly from its storage URL.
const ALLOWED_IMAGE_CONTENT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

function assertAllowedImageContentType(contentType) {
  if (!ALLOWED_IMAGE_CONTENT_TYPES.includes(contentType)) {
    const err = new Error(`Unsupported image type: ${contentType}`);
    err.status = 400;
    throw err;
  }
}

function sanitizeFilename(name) {
  return String(name || 'photo')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120) || 'photo';
}

function buildObjectKeys({ galleryId, filename, uniqueId }) {
  const safe = sanitizeFilename(filename);
  const base = `galleries/${galleryId}/${uniqueId}-${safe}`;
  const previewKey = `${base}.preview.jpg`;
  const archiveKey = base;
  return { previewKey, archiveKey };
}

/**
 * Create signed PUT URLs for a compressed R2 preview and original B2 archive.
 */
export async function createDualUploadUrls(env, {
  galleryId,
  filename,
  previewContentType = 'image/jpeg',
  archiveContentType = 'application/octet-stream',
  uniqueId = crypto.randomUUID(),
}) {
  requireEnv(env, [
    'CLOUDFLARE_ACCOUNT_ID',
    'R2_ACCESS_KEY_ID',
    'R2_SECRET_ACCESS_KEY',
    'R2_BUCKET_NAME',
    'R2_PUBLIC_BASE_URL',
    'B2_ACCESS_KEY_ID',
    'B2_SECRET_ACCESS_KEY',
    'B2_BUCKET_NAME',
    'B2_REGION',
  ]);

  if (!galleryId || !filename) {
    throw new Error('galleryId and filename are required');
  }
  // The preview lands on the public R2 CDN, so it's restricted to real image
  // types; the archive is a signed-download-only original and may be a raw
  // camera format, so it keeps the existing application/octet-stream default.
  assertAllowedImageContentType(previewContentType);

  const { previewKey, archiveKey } = buildObjectKeys({ galleryId, filename, uniqueId });
  const r2 = getR2Client(env);
  const b2 = getB2Client(env);

  const [previewUploadUrl, archiveUploadUrl] = await Promise.all([
    getSignedUrl(
      r2,
      new PutObjectCommand({
        Bucket: env.R2_BUCKET_NAME,
        Key: previewKey,
        ContentType: previewContentType,
      }),
      { expiresIn: 3600 }
    ),
    getSignedUrl(
      b2,
      new PutObjectCommand({
        Bucket: env.B2_BUCKET_NAME,
        Key: archiveKey,
        ContentType: archiveContentType,
      }),
      { expiresIn: 3600 }
    ),
  ]);

  return {
    uniqueId,
    previewKey,
    archiveKey,
    previewUploadUrl,
    archiveUploadUrl,
    previewUrl: buildR2PublicUrl(env, previewKey),
    previewContentType,
    archiveContentType,
    archiveBucket: env.B2_BUCKET_NAME,
  };
}

/**
 * Signed PUT URL for a gallery's promo banner image (early-bird pricing —
 * see galleryPricingController.js). R2 only, no B2 archive counterpart: a
 * banner is a marketing graphic, not a sellable photo, so it needs none of
 * the preview/archive split or download-protection the gallery photo
 * pipeline exists for.
 */
export async function createBannerUploadUrl(env, { galleryId, filename, contentType = 'image/jpeg' }) {
  requireEnv(env, [
    'CLOUDFLARE_ACCOUNT_ID',
    'R2_ACCESS_KEY_ID',
    'R2_SECRET_ACCESS_KEY',
    'R2_BUCKET_NAME',
    'R2_PUBLIC_BASE_URL',
  ]);

  if (!galleryId) throw new Error('galleryId is required');
  assertAllowedImageContentType(contentType);

  const key = `promo-banners/${galleryId}/${crypto.randomUUID()}-${sanitizeFilename(filename)}`;
  const r2 = getR2Client(env);

  const uploadUrl = await getSignedUrl(
    r2,
    new PutObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
      ContentType: contentType,
    }),
    { expiresIn: 3600 }
  );

  return { uploadUrl, publicUrl: buildR2PublicUrl(env, key), key, contentType };
}

/**
 * Download URL for a high-res B2 archive object.
 *
 * When `B2_ENDPOINT` is set (the media.editgenlx.com CDN, backed by a now-
 * public bucket), this returns a plain unsigned URL — B2's native download
 * API behind that CDN doesn't check S3-style query signatures, so signing
 * would be theater. Falls back to a real signed S3 URL against B2 directly
 * when no CDN is configured.
 *
 * The browser's `download="..."` anchor attribute is silently ignored for
 * cross-origin URLs (which this always is), so without extra help the saved
 * filename falls back to the raw storage key — the internal `{uuid}-{name}`
 * object key, not the clean original filename. The signed-URL path fixes
 * this via `ResponseContentDisposition`; the plain CDN URL can't (B2's
 * native API doesn't support that override), so callers that care about the
 * saved filename (like the ZIP endpoint) should set it explicitly instead.
 */
export async function createArchiveDownloadUrl(env, { archiveKey, filename, expiresIn = 900 }) {
  if (!archiveKey) throw new Error('archiveKey is required');

  if (env.B2_ENDPOINT) {
    return { downloadUrl: buildB2PublicUrl(env, archiveKey), expiresIn: null };
  }

  requireEnv(env, [
    'B2_ACCESS_KEY_ID',
    'B2_SECRET_ACCESS_KEY',
    'B2_BUCKET_NAME',
    'B2_REGION',
  ]);

  const b2 = getB2Client(env);
  const cleanName = filename ? String(filename).replace(/["\r\n]/g, '').trim() : '';
  const downloadUrl = await getSignedUrl(
    b2,
    new GetObjectCommand({
      Bucket: env.B2_BUCKET_NAME,
      Key: archiveKey,
      ...(cleanName ? { ResponseContentDisposition: `attachment; filename="${cleanName}"` } : {}),
    }),
    { expiresIn }
  );

  return { downloadUrl, expiresIn };
}

/**
 * Server-side (no browser CORS involved) upload passthrough. The client PUTs
 * the file bytes to our own API — which already has permissive CORS for its
 * own origin via Hono — and this forwards them to R2/B2 using the S3 SDK
 * directly, bypassing the need to configure bucket-level CORS for local dev.
 */
export async function proxyUploadObject(env, { bucket, key, contentType, body }) {
  if (!['r2', 'b2'].includes(bucket)) {
    throw new Error('bucket must be "r2" or "b2"');
  }
  if (!key) throw new Error('key is required');

  const client = bucket === 'r2' ? getR2Client(env) : getB2Client(env);
  const bucketName = bucket === 'r2' ? env.R2_BUCKET_NAME : env.B2_BUCKET_NAME;

  await client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: body,
      ContentType: contentType || 'application/octet-stream',
    })
  );

  return { ok: true, bucket, key };
}

/**
 * Best-effort bulk delete (S3 DeleteObjects caps at 1000 keys per call).
 */
export async function deleteObjects(env, { bucket, keys }) {
  const filtered = (keys || []).filter(Boolean);
  if (!filtered.length) return { deleted: 0 };

  const client = bucket === 'r2' ? getR2Client(env) : getB2Client(env);
  const bucketName = bucket === 'r2' ? env.R2_BUCKET_NAME : env.B2_BUCKET_NAME;

  let deleted = 0;
  for (let i = 0; i < filtered.length; i += 1000) {
    const chunk = filtered.slice(i, i + 1000);
    await client.send(
      new DeleteObjectsCommand({
        Bucket: bucketName,
        Delete: { Objects: chunk.map((Key) => ({ Key })) },
      })
    );
    deleted += chunk.length;
  }
  return { deleted };
}

/**
 * Generic signed URL helper (legacy single-bucket actions).
 */
export async function createSignedUrl(env, { action, storageType, fileName, fileType }) {
  const isB2 = storageType === 'b2';
  const client = isB2 ? getB2Client(env) : getR2Client(env);
  const bucketName = isB2 ? env.B2_BUCKET_NAME : env.R2_BUCKET_NAME;

  if (action === 'getUploadUrl') {
    const uploadUrl = await getSignedUrl(
      client,
      new PutObjectCommand({
        Bucket: bucketName,
        Key: fileName,
        ContentType: fileType,
      }),
      { expiresIn: 3600 }
    );
    return { uploadUrl };
  }

  if (action === 'getDownloadUrl') {
    const downloadUrl = await getSignedUrl(
      client,
      new GetObjectCommand({
        Bucket: bucketName,
        Key: fileName,
      }),
      { expiresIn: 900 }
    );
    return { downloadUrl };
  }

  throw new Error('Invalid action');
}
