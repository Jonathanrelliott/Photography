import { Check, CircleUserRound, Copy, Link2, Mail, Move, Trash2, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  createShareLink,
  deleteShareLink,
  inviteToGallery,
  listGalleryAccess,
  listShareLinks,
  revokeGalleryAccess,
} from "./api.js";
import { DEFAULT_FOCAL_POINT, focalStyle, parseFocalPoint } from "./galleryThemes.js";
function C(e) {
  return `${window.location.origin}/shared/${e}`;
}
function w(e) {
  if (!e) return "Never expires";
  let t = new Date(e);
  return t < new Date() ? "Expired" : `Expires ${t.toLocaleDateString()}`;
}
const T = {
  full: "Full gallery",
  selected: "Selected photos",
  preview: "Preview only (no downloads)",
};
export function ShareLinksPanel({ galleryId: e, photos: t = [], claimedByEmail: n = undefined }) {
  let [r, i] = useState([]),
    [f, _] = useState([]),
    [v, ee] = useState(true),
    [b, E] = useState(""),
    [D, O] = useState(""),
    [k, te] = useState("full"),
    [A, j] = useState([]),
    [M, N] = useState(""),
    [P, F] = useState(""),
    [I, L] = useState(false),
    [R, z] = useState(""),
    [B, V] = useState("full"),
    [H, U] = useState(""),
    [W, G] = useState(false);
  useEffect(() => {
    if (!e) return;
    let t = false;
    return (
      (async () => {
        ee(true);
        E("");
        try {
          let [n, r] = await Promise.all([listShareLinks(e), listGalleryAccess(e)]);
          t || (i(n.shares || []), _(r.access || []));
        } catch (e) {
          t || E(e.message || "Could not load sharing settings");
        } finally {
          t || ee(false);
        }
      })(),
      () => {
        t = true;
      }
    );
  }, [e]);
  let K = async (t) => {
      t.preventDefault();
      L(true);
      E("");
      try {
        let { share: t } = await createShareLink(e, {
          accessType: k,
          photoIds: k === "selected" ? A : null,
          expiresInDays: M ? Number(M) : null,
          label: P || null,
        });
        i((e) => [t, ...e]);
        F("");
        j([]);
      } catch (e) {
        E(e.message || "Could not create share link");
      } finally {
        L(false);
      }
    },
    q = async (t) => {
      try {
        await deleteShareLink(e, t);
        i((e) => e.filter((e) => e.id !== t));
      } catch (e) {
        E(e.message || "Could not revoke share link");
      }
    },
    ne = async (e) => {
      try {
        await navigator.clipboard.writeText(C(e));
        O(e);
        setTimeout(() => O(""), 1500);
      } catch {}
    },
    J = async (t) => {
      if ((t.preventDefault(), R.trim())) {
        G(true);
        E("");
        try {
          let { access: t } = await inviteToGallery(e, {
            email: R.trim(),
            accessType: B,
            expiresInDays: H ? Number(H) : null,
          });
          _((e) => [t, ...e.filter((e) => e.id !== t.id)]);
          z("");
        } catch (e) {
          E(e.message || "Could not send invite");
        } finally {
          G(false);
        }
      }
    },
    Y = async (t) => {
      try {
        await revokeGalleryAccess(e, t);
        _((e) => e.filter((e) => e.id !== t));
      } catch (e) {
        E(e.message || "Could not revoke access");
      }
    },
    X = (e) => {
      j((t) => (t.includes(e) ? t.filter((t) => t !== e) : [...t, e]));
    };
  return (
    <div className="space-y-8">
      {b && (
        <p className="text-xs text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">
          {b}
        </p>
      )}
      {n !== undefined && (
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
            <CircleUserRound className="w-4 h-4 text-[#6cc255]" />
            {" Account Access"}
          </h3>
          {n ? (
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-slate-900/70 border border-slate-800">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-200 truncate">{n}</p>
                <p className="text-3xs text-slate-500 mt-0.5">Full owner access — claimed this gallery</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">No account has claimed this gallery yet.</p>
          )}
        </div>
      )}
      <div>
        <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
          <Link2 className="w-4 h-4 text-[#6cc255]" />
          {" Share Links"}
        </h3>
        <form onSubmit={K} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-3xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              Label (optional)
            </label>
            <input
              type="text"
              value={P}
              onChange={(e) => F(e.target.value)}
              placeholder="e.g. Grandma's copy"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]"
            />
          </div>
          <div>
            <label className="block text-3xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              Access
            </label>
            <select
              value={k}
              onChange={(e) => te(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]"
            >
              <option value="full">Full gallery (view + download)</option>
              <option value="selected">Selected photos only</option>
              <option value="preview">Preview only (no downloads)</option>
            </select>
          </div>
          <div>
            <label className="block text-3xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              Expires in (days)
            </label>
            <input
              type="number"
              min="1"
              value={M}
              onChange={(e) => N(e.target.value)}
              placeholder="Never"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]"
            />
          </div>
          {k === "selected" && (
            <div className="sm:col-span-2 max-h-40 overflow-y-auto grid grid-cols-3 sm:grid-cols-4 gap-2 p-2 bg-slate-950/60 border border-slate-800 rounded-lg">
              {t.length === 0 && (
                <p className="col-span-full text-xs text-slate-500 py-2">No photos in this gallery yet.</p>
              )}
              {t.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => X(e.id)}
                  className={`relative h-16 rounded-md overflow-hidden border-2 cursor-pointer ${A.includes(e.id) ? "border-[#6cc255]" : "border-transparent"}`}
                >
                  <img src={e.preview_url} alt={e.filename} className="w-full h-full object-cover" />
                  {A.includes(e.id) && (
                    <span className="absolute inset-0 bg-[#6cc255]/30 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={I || (k === "selected" && !A.length)}
              className="px-4 py-2 text-xs font-bold rounded-lg bg-[#6cc255] text-slate-950 hover:bg-[#7ad362] disabled:opacity-50 cursor-pointer"
            >
              {I ? "Creating…" : "Create Share Link"}
            </button>
          </div>
        </form>
        {v ? (
          <p className="text-xs text-slate-500">Loading share links…</p>
        ) : r.length === 0 ? (
          <p className="text-xs text-slate-500">No share links yet.</p>
        ) : (
          <ul className="space-y-2">
            {r.map((e) => {
              let t = !!e.revoked_at,
                n = e.expires_at && new Date(e.expires_at) < new Date(),
                r = t || n;
              return (
                <li
                  key={e.id}
                  className={`flex flex-wrap items-center gap-3 px-3 py-2.5 rounded-lg border ${r ? "bg-slate-900/30 border-slate-800/60 opacity-60" : "bg-slate-900/70 border-slate-800"}`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-200 truncate">
                      {e.label || "Untitled link"}
                      <span className="ml-2 text-3xs font-bold uppercase tracking-wider text-[#6cc255]">
                        {T[e.access_type]}
                      </span>
                    </p>
                    <p className="text-3xs text-slate-500 mt-0.5 truncate">
                      {t ? "Revoked" : w(e.expires_at)}
                      {" · "}
                      {e.view_count}
                      {" view"}
                      {e.view_count === 1 ? "" : "s"}
                      {e.max_views ? ` / ${e.max_views} max` : ""}
                    </p>
                  </div>
                  {!r && (
                    <button
                      type="button"
                      onClick={() => ne(e.token)}
                      className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-3xs font-bold rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
                    >
                      {D === e.token ? (
                        <Check className="w-3 h-3 text-[#6cc255]" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      {D === e.token ? "Copied" : "Copy Link"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => q(e.id)}
                    className="shrink-0 text-slate-500 hover:text-red-400 cursor-pointer"
                    aria-label="Revoke"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div>
        <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
          <Mail className="w-4 h-4 text-[#6cc255]" />
          {" Invite by Email"}
        </h3>
        <form onSubmit={J} className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
          <div className="sm:col-span-2">
            <label className="block text-3xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={R}
              onChange={(e) => z(e.target.value)}
              placeholder="client@example.com"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]"
            />
          </div>
          <div>
            <label className="block text-3xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              Access
            </label>
            <select
              value={B}
              onChange={(e) => V(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]"
            >
              <option value="full">Full gallery</option>
              <option value="preview">Preview only</option>
            </select>
          </div>
          <div>
            <label className="block text-3xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              Access expires after (days)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                value={H}
                onChange={(e) => U(e.target.value)}
                placeholder="Never expires"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]"
              />
              <button
                type="submit"
                disabled={W}
                className="shrink-0 px-4 py-2 text-xs font-bold rounded-lg bg-[#6cc255] text-slate-950 hover:bg-[#7ad362] disabled:opacity-50 cursor-pointer"
              >
                {W ? "…" : "Invite"}
              </button>
            </div>
          </div>
        </form>
        {v ? (
          <p className="text-xs text-slate-500">Loading access…</p>
        ) : f.length === 0 ? (
          <p className="text-xs text-slate-500">No one has been invited yet.</p>
        ) : (
          <ul className="space-y-2">
            {f.map((e) => (
              <li
                key={e.id}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-slate-900/70 border border-slate-800"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-200 truncate">
                    {e.email || e.user_id}
                    <span className="ml-2 text-3xs font-bold uppercase tracking-wider text-[#6cc255]">
                      {T[e.access_type]}
                    </span>
                  </p>
                  <p className="text-3xs text-slate-500 mt-0.5">{w(e.expires_at)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => Y(e.id)}
                  className="shrink-0 text-slate-500 hover:text-red-400 cursor-pointer"
                  aria-label="Revoke access"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
export function CoverPhotoPicker(e) {
  let { label: n, photos: r, selectedUrl: i, onSelect: o, disabled: s } = e,
    [c, l] = useState(""),
    u;
  {
    let e = c.trim().toLowerCase();
    u = e
      ? r.filter(
          (t) =>
            (t.filename || "").toLowerCase().includes(e) || (t.player_name || "").toLowerCase().includes(e),
        )
      : r;
  }
  let d = u;
  let p = (e) => l(e.target.value);
  let h = d.length === 0 && <p className="col-span-full text-xs text-slate-500 py-2">No matching photos.</p>;
  let g;
  {
    let e = (e) => (
      <button
        key={e.id}
        type="button"
        disabled={s}
        onClick={() => o(e)}
        className={`relative h-16 rounded-md overflow-hidden border-2 cursor-pointer disabled:opacity-50 ${i === e.preview_url ? "border-[#6cc255]" : "border-transparent hover:border-slate-600"}`}
      >
        <img src={e.preview_url} alt={e.filename} className="w-full h-full object-cover" />
        {i === e.preview_url && (
          <span className="absolute inset-0 bg-[#6cc255]/30 flex items-center justify-center">
            <Check className="w-4 h-4 text-white" />
          </span>
        )}
      </button>
    );
    g = d.map(e);
  }
  return (
    <div>
      <p className="text-3xs font-bold text-slate-300 uppercase tracking-wider mb-2">{n}</p>
      <input
        type="text"
        value={c}
        onChange={p}
        placeholder="Search by filename or player…"
        className="w-full mb-2 px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-[#6cc255]"
      />
      <div className="max-h-48 overflow-y-auto grid grid-cols-3 gap-2 p-2 bg-slate-950/60 border border-slate-800 rounded-lg">
        {h}
        {g}
      </div>
    </div>
  );
}
const k = 2.2;
const te = ["top-left", "top-right", "bottom-left", "bottom-right"];
function A(e, t) {
  let n = e.width / t.width,
    r,
    i;
  return (
    t.width / t.height > k ? ((i = t.height), (r = i * k)) : ((r = t.width), (i = r / k)),
    {
      coverW: r * n,
      coverH: i * n,
    }
  );
}
function FocalPointEditor(e) {
  let { imageUrl: n, position: r, onSave: i, onClose: a } = e,
    o = useRef(null),
    s = parseFocalPoint(r);
  let c = s,
    l = {
      x: c.x,
      y: c.y,
    };
  let [u, d] = useState(l),
    [p, m] = useState(c.zoom),
    [h, g] = useState(null),
    [_, ee] = useState(null),
    y = useRef(null),
    b = () => {
      if (!h) return;
      let e = () => {
        let e = o.current?.getBoundingClientRect();
        e?.width &&
          e?.height &&
          ee({
            width: e.width,
            height: e.height,
          });
      };
      return (e(), window.addEventListener("resize", e), () => window.removeEventListener("resize", e));
    },
    C = [h];
  useLayoutEffect(b, C);
  let w = _ && h ? A(_, h) : null;
  let T = w,
    E = T ? T.coverW / p : 0,
    O = T ? T.coverH / p : 0,
    j = _ ? (u.x / 100) * _.width - E / 2 : 0,
    M = _ ? (u.y / 100) * _.height - O / 2 : 0,
    N = (e, t) => {
      let n = o.current?.getBoundingClientRect();
      if (!n || !T) return;
      let r = e - n.left,
        i = t - n.top;
      r = Math.min(Math.max(r, E / 2), n.width - E / 2);
      i = Math.min(Math.max(i, O / 2), n.height - O / 2);
      d({
        x: Math.round((r / n.width) * 1e3) / 10,
        y: Math.round((i / n.height) * 1e3) / 10,
      });
    };
  let P = N,
    F = (e) => {
      let t = o.current?.getBoundingClientRect();
      if (!t || !T) return;
      let n = (u.x / 100) * t.width,
        r = (u.y / 100) * t.height,
        i = T.coverW / 2,
        a = Math.min(n, t.width - n),
        s = Math.min(r, t.height - r) * k,
        c = Math.max(1, Math.min(i, a, s)),
        l = T.coverW / 2 / 3,
        d = Math.abs(e - (t.left + n));
      d = Math.min(Math.max(d, Math.min(l, c)), c);
      let f = T.coverW / (2 * d);
      m(Math.round(Math.min(3, Math.max(1, f)) * 100) / 100);
    };
  let I = F,
    L = (e) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      y.current = "move";
      P(e.clientX, e.clientY);
    };
  let R = L,
    z = (e) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      y.current = "resize";
      I(e.clientX);
    };
  let B = z,
    V = (e) => {
      y.current === "move" ? P(e.clientX, e.clientY) : y.current === "resize" && I(e.clientX);
    };
  let H = V,
    U = (e) => {
      y.current = null;
      e.currentTarget.releasePointerCapture(e.pointerId);
    };
  let W = U;
  let ne = (e) =>
    g({
      width: e.target.naturalWidth,
      height: e.target.naturalHeight,
    });
  let Y = T && (
    <>
      <div
        onPointerDown={R}
        onPointerMove={H}
        onPointerUp={W}
        className="absolute border-2 border-[#6cc255] cursor-move"
        style={{
          left: j,
          top: M,
          width: E,
          height: O,
          boxShadow: "0 0 0 2000px rgba(2,6,23,0.72)",
        }}
      />
      {te.map((e) => {
        let t = e.startsWith("top"),
          n = e.endsWith("left");
        return (
          <div
            key={e}
            onPointerDown={B}
            onPointerMove={H}
            onPointerUp={W}
            className={`absolute w-4 h-4 rounded-full bg-[#6cc255] border-2 border-slate-950 ${t ? "cursor-nwse-resize" : "cursor-nesw-resize"}`}
            style={{
              left: j + (n ? 0 : E) - 8,
              top: M + (t ? 0 : O) - 8,
            }}
          />
        );
      })}
    </>
  );
  return (
    <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white">Adjust Hero Position</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Drag the box to reposition it, or drag a corner to zoom in/out.
            </p>
          </div>
          <button
            type="button"
            onClick={a}
            aria-label="Close"
            className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center justify-center bg-slate-950 rounded-xl overflow-hidden">
          <div
            ref={o}
            className="relative inline-block touch-none select-none cursor-crosshair"
            onPointerDown={R}
            onPointerMove={H}
            onPointerUp={W}
          >
            <img
              src={n}
              alt=""
              draggable={false}
              onLoad={ne}
              className="block max-h-[55vh] max-w-full pointer-events-none"
            />
            {Y}
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={a}
            className="px-4 py-2 text-xs font-bold rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => i(`${u.x}% ${u.y}% ${p}`)}
            className="px-4 py-2 text-xs font-bold rounded-lg bg-[#6cc255] text-slate-950 hover:bg-[#7ad362] cursor-pointer"
          >
            Save Position
          </button>
        </div>
      </div>
    </div>
  );
}
export function BannerPhotoPicker(e) {
  let { photos: n, selectedUrls: r, positions: i, onChange: a, disabled: o, max: s } = e,
    [c, l] = useState(""),
    [u, d] = useState(null),
    p,
    m,
    h,
    g,
    v,
    y,
    C,
    w;
  {
    let e = c.trim().toLowerCase(),
      u = e
        ? n.filter(
            (t) =>
              (t.filename || "").toLowerCase().includes(e) || (t.player_name || "").toLowerCase().includes(e),
          )
        : n,
      x = (e, t) => i?.[t] || "50% 50% 1";
    p = r.map(x);
    let T = (e) => {
      let t = r.indexOf(e.preview_url);
      if (t !== -1)
        a({
          urls: r.filter((e, n) => n !== t),
          positions: p.filter((e, n) => n !== t),
        });
      else {
        if (r.length >= s) return;
        a({
          urls: [...r, e.preview_url],
          positions: [...p, DEFAULT_FOCAL_POINT],
        });
      }
    };
    m = (e, t) => {
      a({
        urls: r,
        positions: p.map((n, r) => (r === e ? t : n)),
      });
    };
    y = (
      <p className="text-3xs font-bold text-slate-300 uppercase tracking-wider mb-2">
        Hero Images ({r.length}/{s})
      </p>
    );
    C = r.length > 0 && (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
        {r.map((e, t) => (
          <div
            key={e}
            className="flex items-center gap-2.5 p-2 bg-slate-950/60 border border-slate-800 rounded-lg"
          >
            <div className="relative w-16 h-16 rounded-md overflow-hidden border border-[#6cc255] shrink-0">
              <img
                src={e}
                alt={`Hero ${t + 1}`}
                className="w-full h-full object-cover"
                style={focalStyle(p[t])}
              />
              <span className="absolute top-0.5 left-0.5 px-1 rounded bg-slate-950/80 text-4xs font-bold text-[#6cc255]">
                {t + 1}
              </span>
              <button
                type="button"
                disabled={o}
                onClick={() =>
                  a({
                    urls: r.filter((e, n) => n !== t),
                    positions: p.filter((e, n) => n !== t),
                  })
                }
                aria-label={`Remove hero image ${t + 1}`}
                className="absolute inset-0 bg-slate-950/0 hover:bg-slate-950/60 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
            <button
              type="button"
              disabled={o}
              onClick={() => d(t)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs text-slate-300 hover:border-[#6cc255]/50 hover:text-[#6cc255] cursor-pointer disabled:opacity-50"
            >
              <Move className="w-3.5 h-3.5" />
              {" Adjust Position"}
            </button>
          </div>
        ))}
      </div>
    );
    let E = (e) => l(e.target.value);
    w = (
      <input
        type="text"
        value={c}
        onChange={E}
        placeholder="Search by filename or player…"
        className="w-full mb-2 px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-[#6cc255]"
      />
    );
    h =
      "max-h-48 overflow-y-auto grid grid-cols-3 gap-2 p-2 bg-slate-950/60 border border-slate-800 rounded-lg";
    g = u.length === 0 && <p className="col-span-full text-xs text-slate-500 py-2">No matching photos.</p>;
    v = u.map((e) => {
      let t = r.indexOf(e.preview_url),
        n = t !== -1,
        i = !n && r.length >= s;
      return (
        <button
          key={e.id}
          type="button"
          disabled={o || i}
          onClick={() => T(e)}
          title={i ? `Up to ${s} hero images` : undefined}
          className={`relative h-16 rounded-md overflow-hidden border-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${n ? "border-[#6cc255]" : "border-transparent hover:border-slate-600"}`}
        >
          <img src={e.preview_url} alt={e.filename} className="w-full h-full object-cover" />
          {n && (
            <span className="absolute inset-0 bg-[#6cc255]/30 flex items-center justify-center">
              <span className="w-5 h-5 rounded-full bg-[#6cc255] text-slate-950 text-3xs font-bold flex items-center justify-center">
                {t + 1}
              </span>
            </span>
          )}
        </button>
      );
    });
  }
  let E = u !== null && (
    <FocalPointEditor
      imageUrl={r[u]}
      position={p[u]}
      onClose={() => d(null)}
      onSave={(e) => {
        m(u, e);
        d(null);
      }}
    />
  );
  return (
    <div>
      {y}
      {C}
      {w}
      <div className={h}>
        {g}
        {v}
      </div>
      {E}
    </div>
  );
}
export const GALLERY_LAYOUTS = [
  {
    value: "grid",
    label: "Grid",
    description: "Even grid of photos",
  },
  {
    value: "masonry",
    label: "Masonry",
    description: "Varied heights, Pinterest-style",
  },
  {
    value: "justified",
    label: "Justified Rows",
    description: "Alternating row sizes",
  },
];
