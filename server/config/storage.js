import { S3Client } from '@aws-sdk/client-s3';

/** Cloudflare R2 — lightweight web previews */
export function getR2Client(env) {
  return new S3Client({
    region: 'auto',
    endpoint: `https://${env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    },
    // R2 doesn't support the SDK's default auto-added request checksums;
    // a presigned URL signed with one but PUT from a plain fetch (no
    // matching checksum header) fails with a CORS-looking net::ERR_FAILED.
    requestChecksumCalculation: 'WHEN_REQUIRED',
  });
}

/**
 * Backblaze B2 — high-resolution archives. Always talks to the real B2
 * S3-compatible endpoint directly, for both uploads and signed URLs — the
 * `media.editgenlx.com` CDN (see `buildB2PublicUrl`) is download-only and
 * routes through B2's native API, which doesn't understand S3 signing.
 */
export function getB2Client(env) {
  return new S3Client({
    region: env.B2_REGION || 'us-west-004',
    endpoint: `https://s3.${env.B2_REGION || 'us-west-004'}.backblazeb2.com`,
    credentials: {
      accessKeyId: env.B2_ACCESS_KEY_ID,
      secretAccessKey: env.B2_SECRET_ACCESS_KEY,
    },
    requestChecksumCalculation: 'WHEN_REQUIRED',
  });
}

export function buildR2PublicUrl(env, key) {
  const base = (env.R2_PUBLIC_BASE_URL || '').replace(/\/$/, '');
  if (!base) {
    throw new Error('R2_PUBLIC_BASE_URL is required to build preview URLs');
  }
  return `${base}/${key.split('/').map(encodeURIComponent).join('/')}`;
}

/**
 * Public CDN URL for a B2 archive object, via `media.editgenlx.com`. The
 * bucket is now public and the CDN's Cloudflare rule maps
 * `<host>/<key without the "galleries/" prefix>` back onto the real B2
 * object — no signing, since B2's native download API (behind the CDN)
 * doesn't check S3-style query signatures anyway.
 */
export function buildB2PublicUrl(env, key) {
  const base = (env.B2_ENDPOINT || '').replace(/\/$/, '');
  if (!base) {
    throw new Error('B2_ENDPOINT is required to build public archive URLs');
  }
  const cleanKey = key.replace(/^galleries\//, '');
  return `${base}/${cleanKey.split('/').map(encodeURIComponent).join('/')}`;
}
