import { ArrowDown, ArrowUp, Eye, EyeOff, LoaderCircle, Package, Plus, RotateCcw, Star, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { getPackages, savePackages } from "../../lib/api.js";
import { DEFAULT_PACKAGES, PACKAGE_CATEGORIES, formatPrice } from "../../lib/pricing.js";
import { applyPackages } from "../../lib/usePackages.js";

const inputClass =
  "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]";
const labelClass = "block text-3xs font-bold text-slate-300 uppercase tracking-wider mb-1";

// Editable form row: prices are dollars and features one per line while editing.
function toDraft(p, i) {
  return {
    key: p.key,
    name: p.name || "",
    category: p.category === "individual" ? "individual" : "team",
    price: ((Number(p.priceCents ?? p.price_cents) || 0) / 100).toFixed(2),
    credits: String(p.credits ?? 0),
    description: p.description || "",
    features: (Array.isArray(p.features) ? p.features : []).join("\n"),
    highlight: !!p.highlight,
    active: p.active !== false,
    sortOrder: i,
  };
}

function fromDraft(d, i) {
  return {
    key: d.key,
    name: d.name.trim(),
    category: d.category,
    priceCents: Math.round(Number(d.price) * 100),
    credits: Math.max(0, Math.round(Number(d.credits) || 0)),
    description: d.description.trim(),
    features: d.features
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean),
    highlight: d.highlight,
    active: d.active,
    sortOrder: i,
  };
}

function slugify(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function validate(drafts) {
  const keys = new Set();
  for (const d of drafts) {
    if (!d.name.trim()) return "Every package needs a name.";
    if (!d.key) return `${d.name} needs a key.`;
    if (keys.has(d.key)) return `Two packages share the key "${d.key}".`;
    keys.add(d.key);
    const price = Number(d.price);
    if (!Number.isFinite(price) || price < 0.5) return `${d.name} needs a price of at least $0.50.`;
  }
  if (!drafts.some((d) => d.active)) return "Keep at least one package visible.";
  return "";
}

export function PackagesPanel({ onBack }) {
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [dirty, setDirty] = useState(false);
  const [usingDefaults, setUsingDefaults] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getPackages({ all: true });
      const list = res?.packages?.length ? res.packages : DEFAULT_PACKAGES;
      setUsingDefaults(!res?.packages?.length);
      setDrafts(
        [...list]
          .sort((a, b) => (a.sortOrder ?? a.sort_order ?? 0) - (b.sortOrder ?? b.sort_order ?? 0))
          .map(toDraft),
      );
    } catch (e) {
      setError(e.message || "Could not load packages. Showing the built-in list.");
      setUsingDefaults(true);
      setDrafts(DEFAULT_PACKAGES.map(toDraft));
    } finally {
      setLoading(false);
      setDirty(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const update = (index, field, value) => {
    setDrafts((list) => list.map((d, i) => (i === index ? { ...d, [field]: value } : d)));
    setDirty(true);
    setNotice("");
  };

  const move = (index, delta) => {
    setDrafts((list) => {
      const next = [...list];
      const target = index + delta;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setDirty(true);
  };

  const remove = (index) => {
    const d = drafts[index];
    if (!window.confirm(`Remove ${d.name || "this package"}? Hiding it instead keeps it for later.`)) return;
    setDrafts((list) => list.filter((_, i) => i !== index));
    setDirty(true);
  };

  const add = () => {
    setDrafts((list) => [
      ...list,
      toDraft(
        {
          key: `package-${Date.now().toString(36)}`,
          name: "New package",
          category: "team",
          priceCents: 10000,
          features: [],
          active: false,
        },
        list.length,
      ),
    ]);
    setDirty(true);
  };

  const save = async () => {
    const problem = validate(drafts);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = drafts.map(fromDraft);
      const res = await savePackages(payload);
      applyPackages(res?.packages || payload);
      setUsingDefaults(false);
      setDirty(false);
      setNotice("Saved. The home page and booking page now show these packages.");
    } catch (e) {
      setError(e.message || "Could not save packages");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="font-varsity text-xs tracking-[0.25em] uppercase text-accent mb-2 flex items-center gap-2">
            <Package className="w-4 h-4" />
            {" Money"}
          </p>
          <h1 className="font-campus text-4xl sm:text-5xl text-cream leading-none">Packages</h1>
        </div>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full border border-cream/15 text-sm font-semibold text-cream/80 hover:border-accent hover:text-accent cursor-pointer transition-colors"
        >
          ← Galleries
        </button>
      </div>
      <p className="text-sm text-slate-400 max-w-2xl">
        These are the packages on the home page pricing section and the booking page. Checkout charges the
        price set here. Hidden packages stay saved but are not shown to clients.
      </p>
      {usingDefaults && !loading && (
        <div className="p-3 rounded-xl border border-amber-900/50 bg-amber-950/30 text-amber-300 text-xs">
          No saved packages yet, so this is the built-in list. Save once to make it editable.
        </div>
      )}
      {error && (
        <div className="p-3 rounded-xl border border-red-900/50 bg-red-950/30 text-red-300 text-xs">{error}</div>
      )}
      {notice && (
        <div className="p-3 rounded-xl border border-emerald-900/50 bg-emerald-950/30 text-emerald-300 text-xs">
          {notice}
        </div>
      )}
      {loading ? (
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <LoaderCircle className="w-4 h-4 animate-spin" /> Loading packages…
        </div>
      ) : (
        <div className="space-y-4">
          {drafts.map((d, i) => (
            <div
              key={i}
              className={`p-4 sm:p-6 bg-slate-900/40 border rounded-2xl ${d.active ? "border-slate-800" : "border-slate-800/60 opacity-70"}`}
            >
              <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  {d.name || "Untitled"}
                  <span className="text-slate-500 font-normal">
                    {Number.isFinite(Number(d.price)) ? formatPrice(Math.round(Number(d.price) * 100)) : ""}
                  </span>
                  {d.highlight && <Star className="w-3.5 h-3.5 text-[#6cc255]" aria-label="Highlighted" />}
                  {!d.active && <span className="text-3xs uppercase tracking-wider text-amber-400">Hidden</span>}
                </h2>
                <div className="flex items-center gap-1">
                  <IconButton label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                    <ArrowUp className="w-4 h-4" />
                  </IconButton>
                  <IconButton label="Move down" onClick={() => move(i, 1)} disabled={i === drafts.length - 1}>
                    <ArrowDown className="w-4 h-4" />
                  </IconButton>
                  <IconButton label={d.active ? "Hide" : "Show"} onClick={() => update(i, "active", !d.active)}>
                    {d.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </IconButton>
                  <IconButton label="Remove" onClick={() => remove(i)}>
                    <Trash2 className="w-4 h-4" />
                  </IconButton>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Name</label>
                  <input
                    type="text"
                    value={d.name}
                    onChange={(e) => update(i, "name", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Price ($)</label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.01"
                    value={d.price}
                    onChange={(e) => update(i, "price", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Type</label>
                  <select
                    value={d.category}
                    onChange={(e) => update(i, "category", e.target.value)}
                    className={`${inputClass} cursor-pointer`}
                  >
                    {PACKAGE_CATEGORIES.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className={labelClass}>Short description</label>
                  <textarea
                    rows={4}
                    value={d.description}
                    onChange={(e) => update(i, "description", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Features (one per line)</label>
                  <textarea
                    rows={4}
                    value={d.features}
                    onChange={(e) => update(i, "features", e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="flex items-center gap-6 flex-wrap mt-4 text-xs text-slate-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={d.highlight}
                    onChange={(e) => update(i, "highlight", e.target.checked)}
                  />
                  Highlight as the popular pick
                </label>
                <label className="inline-flex items-center gap-2">
                  Key
                  <input
                    type="text"
                    value={d.key}
                    onChange={(e) => update(i, "key", slugify(e.target.value))}
                    className={`${inputClass} w-48 py-1 text-xs`}
                  />
                </label>
              </div>
            </div>
          ))}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={add}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg cursor-pointer hover:border-[#6cc255]"
            >
              <Plus className="w-3.5 h-3.5" /> Add package
            </button>
            <button
              onClick={load}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg cursor-pointer hover:border-[#6cc255] disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Discard changes
            </button>
            <button
              onClick={save}
              disabled={saving || !dirty}
              className="ml-auto px-5 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg cursor-pointer disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save packages"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function IconButton({ label, onClick, disabled, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="p-2 rounded-lg text-slate-400 hover:text-[#6cc255] hover:bg-slate-800 cursor-pointer disabled:opacity-30 disabled:cursor-default"
    >
      {children}
    </button>
  );
}
