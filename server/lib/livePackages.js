import { getSupabaseAdmin } from '../config/supabase.js';
import { SESSION_PACKAGES, findProduct } from './catalog.js';

// PostgREST / Postgres codes for "that table does not exist".
const MISSING_TABLE = new Set(['PGRST205', '42P01']);

/**
 * The packages on sale right now, at the prices set on the admin Packages page.
 * Falls back to the built-in list only when none have been saved, which is also
 * when the site itself shows the built-in list. Any other failure throws: a
 * guessed price must never be charged.
 */
export async function listLivePackages(env) {
  const { data, error } = await getSupabaseAdmin(env)
    .from('packages')
    .select('key, name, category, price_cents, credits, description')
    .eq('active', true)
    .order('sort_order');

  if (error && !MISSING_TABLE.has(error.code)) throw new Error(error.message);
  if (error || !data?.length) return SESSION_PACKAGES;

  return data.map((row) => ({
    key: row.key,
    name: row.name,
    category: row.category,
    priceCents: row.price_cents,
    credits: row.credits,
    description: row.description,
  }));
}

/** Like findProduct(), but packages use the live admin-set price. */
export async function findLiveProduct(env, key) {
  const product = findProduct(key);
  if (product && product.kind !== 'package') return product;
  const pkg = (await listLivePackages(env)).find((p) => p.key === String(key || ''));
  return pkg ? { ...pkg, kind: 'package' } : null;
}
