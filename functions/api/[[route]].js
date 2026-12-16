import { createApiApp } from "../../server/app/apiApp.js";
import { resolveEnv } from "../../server/lib/env.js";

// Catch-all for /api/*. More specific files (packages.js) win over this one.
// Needs the nodejs_compat flag from wrangler.toml.
export async function onRequest(context) {
  const env = resolveEnv(context.env);
  return createApiApp(() => env).fetch(context.request);
}
