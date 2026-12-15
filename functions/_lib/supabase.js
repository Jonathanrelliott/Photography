// Minimal Supabase helpers for Cloudflare Pages Functions, using plain fetch.
// Needs these Pages environment variables (set in the Cloudflare dashboard, never in the repo):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

export function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

function base(env) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Server is missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }
  return env.SUPABASE_URL.replace(/\/$/, "");
}

// PostgREST call with the service role (bypasses RLS; only use after checking access).
export async function rest(env, path, init = {}) {
  const res = await fetch(`${base(env)}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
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
  const res = await fetch(`${base(env)}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${token}` },
  });
  return res.ok ? res.json() : null;
}

// Admins are users whose profiles.role is 'admin' (same rule the admin dashboard shows).
export async function requireAdmin(env, request) {
  const user = await getUser(env, request);
  if (!user) return { error: json({ error: "Sign in required" }, 401) };
  const rows = await rest(env, `profiles?id=eq.${encodeURIComponent(user.id)}&select=role`);
  if (rows?.[0]?.role !== "admin") return { error: json({ error: "Admins only" }, 403) };
  return { user };
}
