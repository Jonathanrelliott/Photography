// GET  /api/packages        public: visible packages, in display order
// GET  /api/packages?all=1  admin: every package, hidden ones included
// PUT  /api/packages        admin: replace the whole list { packages: [...] }
import { json, requireAdmin, rest } from "../_lib/supabase.js";

const COLUMNS =
  "key,name,category,price_cents,credits,description,features,highlight,sort_order,active,updated_at";

function toClient(row) {
  return {
    key: row.key,
    name: row.name,
    category: row.category,
    priceCents: row.price_cents,
    credits: row.credits,
    description: row.description,
    features: row.features || [],
    highlight: row.highlight,
    sortOrder: row.sort_order,
    active: row.active,
  };
}

function toRow(p, i) {
  const key = String(p.key || "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const name = String(p.name || "").trim();
  const priceCents = Math.round(Number(p.priceCents));
  if (!key || !name) throw new Error("Every package needs a key and a name");
  if (!Number.isFinite(priceCents) || priceCents < 50) throw new Error(`${name} needs a price of at least $0.50`);
  return {
    key,
    name: name.slice(0, 80),
    category: p.category === "individual" ? "individual" : "team",
    price_cents: priceCents,
    credits: Math.max(0, Math.round(Number(p.credits) || 0)),
    description: String(p.description || "").slice(0, 600),
    features: (Array.isArray(p.features) ? p.features : [])
      .map((f) => String(f).trim().slice(0, 200))
      .filter(Boolean)
      .slice(0, 12),
    highlight: !!p.highlight,
    sort_order: i,
    active: p.active !== false,
    updated_at: new Date().toISOString(),
  };
}

export async function onRequestGet({ request, env }) {
  try {
    const all = new URL(request.url).searchParams.get("all") === "1";
    if (all) {
      const { error } = await requireAdmin(env, request);
      if (error) return error;
    }
    const filter = all ? "" : "&active=eq.true";
    const rows = await rest(env, `packages?select=${COLUMNS}${filter}&order=sort_order.asc`);
    return json(
      { packages: rows.map(toClient) },
      200,
      all ? { "Cache-Control": "no-store" } : { "Cache-Control": "public, max-age=60" },
    );
  } catch (e) {
    return json({ error: e.message }, e.status || 500);
  }
}

export async function onRequestPut({ request, env }) {
  try {
    const { error } = await requireAdmin(env, request);
    if (error) return error;
    const body = await request.json().catch(() => ({}));
    if (!Array.isArray(body.packages) || !body.packages.length) {
      return json({ error: "Send at least one package" }, 400);
    }
    let rows;
    try {
      rows = body.packages.map(toRow);
    } catch (e) {
      return json({ error: e.message }, 400);
    }
    const keys = rows.map((r) => r.key);
    if (new Set(keys).size !== keys.length) return json({ error: "Two packages share a key" }, 400);
    if (!rows.some((r) => r.active)) return json({ error: "Keep at least one package visible" }, 400);

    // Upsert the new list, then delete packages that were removed.
    await rest(env, "packages?on_conflict=key", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(rows),
    });
    const keep = keys.map((k) => `"${k}"`).join(",");
    await rest(env, `packages?key=not.in.(${keep})`, { method: "DELETE" });

    const saved = await rest(env, `packages?select=${COLUMNS}&order=sort_order.asc`);
    return json({ packages: saved.map(toClient) });
  } catch (e) {
    return json({ error: e.message }, e.status || 500);
  }
}
