// Minimal Supabase helpers for Cloudflare Pages Functions, using plain fetch.
// Needs these Pages environment variables (set in the Cloudflare dashboard, never in the repo):
//   SUPABASE_URL, SUPABASE_SECRET_KEY (or the older SUPABASE_SERVICE_ROLE_KEY)
import { resolveEnv } from "../../server/lib/env.js";

export function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

function config(rawEnv) {
  const env = resolveEnv(rawEnv);
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Server is missing SUPABASE_URL or SUPABASE_SECRET_KEY");
  }
  return { url: env.SUPABASE_URL.replace(/\/$/, ""), key: env.SUPABASE_SERVICE_ROLE_KEY };
}

// PostgREST call with the service role (bypasses RLS; only use after checking access).
export async function rest(env, path, init = {}) {
  const { url, key } = config(env);
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const err = new Error(data?.message || `Supabase request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Returns the signed-in user for the request's bearer token, or null.
export async function getUser(env, request) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return null;
  const { url, key } = config(env);
  const res = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: key, Authorization: `Bearer ${token}` },
  });
  return res.ok ? res.json() : null;
}

// Admins have profiles.role 'admin' or an address in ADMIN_EMAILS (same rule as isUserAdmin in server/).
export async function requireAdmin(env, request) {
  const user = await getUser(env, request);
  if (!user) return { error: json({ error: "Sign in required" }, 401) };
  const rows = await rest(env, `profiles?id=eq.${encodeURIComponent(user.id)}&select=role`);
  const adminEmails = String(env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const isAdmin = rows?.[0]?.role === "admin" || adminEmails.includes(String(user.email || "").toLowerCase());
  if (!isAdmin) return { error: json({ error: "Admins only" }, 403) };
  return { user };
}
