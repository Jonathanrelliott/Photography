import {
  Check,
  Clock,
  LoaderCircle,
  Lock,
  MessageSquare,
  PanelsTopLeft,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  TriangleAlert,
  UserCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
  deleteGallery,
  getGallery,
  getGalleryFeedback,
  getMe,
  setGalleryExpiration,
  updateGalleryDesign,
} from "../lib/api.js";
import { loginPath } from "../lib/authRedirect.js";
import { formatShortDate, toDateInputValue } from "../lib/dates.js";
import {
  BannerPhotoPicker,
  CoverPhotoPicker,
  GALLERY_LAYOUTS,
  ShareLinksPanel,
} from "../lib/galleryLayouts.jsx";
import { ACCENT_COLORS, SLIDESHOW_EFFECTS, TITLE_STYLES } from "../lib/galleryThemes.js";
import { useSEO } from "../lib/useSEO.js";
function GallerySettings() {
  useSEO({
    title: "Gallery Settings",
    noindex: true,
  });
  let { slug: t } = useParams(),
    { user: i, loading: a } = useAuth(),
    o = useNavigate(),
    [T, E] = useState(null),
    [D, O] = useState(false),
    [k, A] = useState(true),
    [j, M] = useState(""),
    [N, P] = useState(false),
    [F, I] = useState(false),
    [L, R] = useState(""),
    [z, he] = useState(undefined),
    [B, V] = useState(false),
    [H, U] = useState(""),
    [W, G] = useState(false),
    [K, q] = useState(""),
    [J, ge] = useState([]),
    [_e, Y] = useState(false),
    [ve, X] = useState(false),
    Z = D || (!!T && Object.prototype.hasOwnProperty.call(T, "claimed_by_email"));
  T && T.expires_at !== z && (he(T.expires_at), R(T.expires_at ? toDateInputValue(T.expires_at) : ""));
  useEffect(() => {
    if (a || !i) return;
    let e = false;
    return (
      (async () => {
        A(true);
        M("");
        try {
          let [{ gallery: n }, r] = await Promise.all([getGallery(t), getMe().catch(() => null)]);
          if (e) return;
          E(n);
          O(!!r?.profile?.isAdmin);
        } catch (t) {
          e || M(t.message || "Could not load this gallery");
        } finally {
          e || A(false);
        }
      })(),
      () => {
        e = true;
      }
    );
  }, [a, i, t]);
  useEffect(() => {
    (async () => {
      if (!(!T || !Z)) {
        Y(true);
        try {
          let { feedback: e } = await getGalleryFeedback(T.id);
          ge(e || []);
        } catch {
        } finally {
          Y(false);
        }
      }
    })();
  }, [T?.id, Z]);
  let Q = async (e) => {
      if (T) {
        V(true);
        U("");
        try {
          let { gallery: t } = await setGalleryExpiration(T.id, e);
          E((e) => ({
            ...e,
            ...t,
          }));
          U(e ? "Auto-expiration set." : "Auto-expiration removed.");
        } catch (e) {
          M(e.message || "Could not update expiration");
        } finally {
          V(false);
        }
      }
    },
    ye = (e) => {
      let t = new Date();
      t.setDate(t.getDate() + e);
      Q(t.toISOString());
    },
    be = (e) => {
      if ((e.preventDefault(), !L)) {
        Q(null);
        return;
      }
      let [t, n, r] = L.split("-").map(Number);
      Q(new Date(t, n - 1, r, 23, 59, 59).toISOString());
    },
    $ = async (e) => {
      if (!T) return false;
      G(true);
      M("");
      try {
        let { gallery: t } = await updateGalleryDesign(T.id, e);
        return (
          E((e) => ({
            ...e,
            ...t,
          })),
          true
        );
      } catch (e) {
        return (M(e.message || "Could not save gallery design"), false);
      } finally {
        G(false);
      }
    };
  return !a && !i ? (
    <section className="touch-page w-full min-h-screen px-4 py-24 text-slate-100">
      <div className="max-w-md mx-auto text-center py-24">
        <ShieldAlert className="w-8 h-8 text-[#6cc255] mx-auto mb-3" />
        <h1 className="text-xl font-bold text-white mb-2">Sign in required</h1>
        <p className="text-sm text-slate-400 mb-6">
          Sign in with the account this gallery is shared with to manage its settings.
        </p>
        <Link
          to={loginPath(`/galleries/${t}/settings`)}
          className="px-5 py-2.5 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg hover:bg-[#7ad362]"
        >
          Sign In
        </Link>
      </div>
    </section>
  ) : (
    <section className="touch-page w-full min-h-screen px-4 sm:px-8 pt-20 pb-16 sm:py-24 text-slate-100">
      <div className="max-w-4xl mx-auto">
        <Link
          to={`/galleries/${t}`}
          className="text-xs font-semibold text-[#6cc255] hover:underline mb-4 inline-block"
        >
          ← Back to Gallery
        </Link>
        {k && (
          <div className="py-24 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
            <LoaderCircle className="w-4 h-4 animate-spin" />
            {" Loading gallery settings…"}
          </div>
        )}
        {!k && j && !T && (
          <div className="py-24 text-center">
            <p className="text-red-400 text-sm">{j}</p>
          </div>
        )}
        {!k && T && (
          <>
            <div className="mb-8 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
                  <Settings className="w-6 h-6 text-[#6cc255]" />
                  {" Gallery Settings"}
                </h1>
                <p className="text-sm text-slate-400 mt-1">{T.title}</p>
              </div>
              {D && (
                <Link
                  to={`/admin?gallery=${T.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 border border-[#6cc255]/50 text-[#6cc255] text-xs font-bold rounded-lg hover:bg-[#6cc255]/10 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {" Open in Admin Panel"}
                </Link>
              )}
            </div>
            {j && (
              <div className="mb-6 p-3 rounded-xl border border-red-900/50 bg-red-950/30 text-red-300 text-xs">
                {j}
              </div>
            )}
            <div className="p-6 sm:p-8 bg-slate-900/40 border border-slate-800 rounded-2xl">
              <ShareLinksPanel galleryId={T.id} photos={T.photos || []} claimedByEmail={T.claimed_by_email} />
            </div>
            {Z && (
              <div className="mt-8 p-6 sm:p-8 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-8">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <PanelsTopLeft className="w-4 h-4 text-[#6cc255]" />
                  {" Gallery Design"}
                </h3>
                <div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        $({
                          status: T.status === "online" ? "offline" : "online",
                        })
                      }
                      disabled={W}
                      title="Whether you (or whoever claimed this gallery) can currently view/download it"
                      className={`px-4 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-colors disabled:opacity-60 ${T.status === "online" ? "bg-green-500 text-slate-950 hover:bg-green-400" : "bg-red-500 text-white hover:bg-red-400"}`}
                    >
                      {T.status === "online" ? "Online" : "Offline"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        $({
                          is_public: !T.is_public,
                        })
                      }
                      disabled={W}
                      title="Whether this gallery shows up on the public All Galleries page"
                      className={`px-4 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-colors disabled:opacity-60 ${T.is_public ? "bg-[#6cc255] text-slate-950 hover:bg-[#7ad362]" : "bg-slate-800 text-slate-300 border border-slate-700 hover:border-slate-500"}`}
                    >
                      {T.is_public ? "Public ✓" : "Private"}
                    </button>
                    <button
                      type="button"
                      disabled={W || (!D && !T.featured)}
                      onClick={() => {
                        D
                          ? $({
                              featured: !T.featured,
                            })
                          : T.featured &&
                            $({
                              featured: false,
                            });
                      }}
                      title={
                        !D && !T.featured
                          ? "Only EditGenlx can feature a gallery"
                          : D
                            ? undefined
                            : "You can remove featuring, but only EditGenlx can grant it"
                      }
                      className={`px-4 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-colors flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed ${!D && !T.featured ? "cursor-not-allowed" : "cursor-pointer"} ${T.featured ? "bg-amber-400/80 text-slate-950 hover:bg-amber-400" : "bg-slate-800 text-slate-400 border border-slate-700"}`}
                    >
                      {!D && <Lock className="w-3 h-3" />} {T.featured ? "Featured ✓" : "Featured"}
                    </button>
                    {T.claimed_by_email && (
                      <span className="px-4 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider bg-slate-800 text-[#6cc255] border border-[#6cc255]/30 flex items-center gap-1.5">
                        <UserCheck className="w-3 h-3" />
                        {" Claimed"}
                      </span>
                    )}
                  </div>
                  <p className="text-2xs text-slate-500 mt-2">
                    Online/Offline controls whether the claimed client currently has access at all. Public
                    controls whether it also shows up on the "All Galleries" page. Featured additionally pins
                    it to the homepage and the top of that listing. You can remove Featured, but only
                    EditGenlx can grant it.
                  </p>
                </div>
                {T.is_public && (
                  <div>
                    <p className="text-3xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Public Downloads
                    </p>
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer w-fit">
                      <input
                        type="checkbox"
                        checked={!!T.allow_public_downloads}
                        disabled={W}
                        onChange={() => {
                          let e = !T.allow_public_downloads;
                          e && Number(T.download_limit ?? 0) > 0
                            ? X(true)
                            : $({
                                allow_public_downloads: e,
                              });
                        }}
                        className="accent-[#6cc255]"
                      />
                      Let anyone browsing this public gallery download photos, not just view them
                    </label>
                  </div>
                )}
                {ve && (
                  <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="w-full max-w-sm bg-slate-900 border border-amber-500/30 rounded-2xl p-6">
                      <div className="flex items-start gap-3 mb-4">
                        <TriangleAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <h3 className="text-sm font-bold text-white mb-1">Enable Public Downloads?</h3>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            {"This gallery has a download limit of "}
                            {T.download_limit} ({T.download_count || 0}
                            {
                              " used so far). Public viewers can utilize your download count. Every download by an anonymous visitor counts the same as your own, and could use up your limit faster than expected."
                            }
                          </p>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => X(false)}
                          className="px-4 py-2 text-xs font-bold rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            $({
                              allow_public_downloads: true,
                            });
                            X(false);
                          }}
                          className="px-4 py-2 text-xs font-bold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer"
                        >
                          Enable Anyway
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <CoverPhotoPicker
                    label="Cover Photo"
                    photos={T.photos || []}
                    selectedUrl={T.cover_preview_url}
                    onSelect={(e) =>
                      $({
                        cover_preview_url: e.preview_url,
                      })
                    }
                    disabled={W}
                  />
                  <BannerPhotoPicker
                    photos={T.photos || []}
                    selectedUrls={T.hero_photo_urls || []}
                    positions={T.hero_photo_positions || []}
                    onChange={({ urls: e, positions: t }) =>
                      $({
                        hero_photo_urls: e,
                        hero_photo_positions: t,
                      })
                    }
                    disabled={W}
                    max={6}
                  />
                </div>
                {(T.hero_photo_urls || []).length > 1 && (
                  <div>
                    <p className="text-3xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Hero Effect
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {SLIDESHOW_EFFECTS.map((e) => (
                        <button
                          key={e.value}
                          type="button"
                          onClick={() =>
                            $({
                              hero_effect: e.value,
                            })
                          }
                          disabled={W}
                          className={`text-left px-3 py-2.5 rounded-lg border text-xs cursor-pointer transition-colors disabled:opacity-60 ${(T.hero_effect || "fade") === e.value ? "border-[#6cc255] bg-[#6cc255]/10 text-[#6cc255]" : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"}`}
                        >
                          <p className="font-bold">{e.label}</p>
                          <p className="text-3xs text-slate-500 mt-0.5">{e.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-3xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Grid Layout
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {GALLERY_LAYOUTS.map((e) => (
                      <button
                        key={e.value}
                        type="button"
                        onClick={() =>
                          $({
                            layout: e.value,
                          })
                        }
                        disabled={W}
                        className={`text-left px-3 py-2.5 rounded-lg border text-xs cursor-pointer transition-colors disabled:opacity-60 ${T.layout === e.value ? "border-[#6cc255] bg-[#6cc255]/10 text-[#6cc255]" : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"}`}
                      >
                        <p className="font-bold">{e.label}</p>
                        <p className="text-3xs text-slate-500 mt-0.5">{e.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-3xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Look & Feel
                  </p>
                  <p className="text-xs text-slate-500 mb-3">
                    Styles the client-facing gallery: title, photo grid, and action buttons. EditGenlx's own
                    branding stays the same.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
                    {TITLE_STYLES.map((e) => (
                      <button
                        key={e.value}
                        type="button"
                        onClick={() =>
                          $({
                            design_preset: e.value,
                          })
                        }
                        disabled={W}
                        className={`text-left px-3 py-2.5 rounded-lg border text-xs cursor-pointer transition-colors disabled:opacity-60 ${(T.design_preset || "classic") === e.value ? "border-[#6cc255] bg-[#6cc255]/10 text-[#6cc255]" : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"}`}
                      >
                        <p className="font-bold">{e.label}</p>
                        <p className="text-3xs text-slate-500 mt-0.5">{e.description}</p>
                      </button>
                    ))}
                  </div>
                  <p className="text-3xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Color Palette
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {ACCENT_COLORS.map((e) => (
                      <button
                        key={e.value}
                        type="button"
                        title={e.label}
                        aria-label={e.label}
                        onClick={() =>
                          $({
                            design_palette: e.value,
                          })
                        }
                        disabled={W}
                        className={`w-8 h-8 rounded-full cursor-pointer disabled:opacity-60 transition-transform hover:scale-110 ${(T.design_palette || "signature") === e.value ? "ring-2 ring-offset-2 ring-offset-slate-900 ring-[#6cc255]" : ""}`}
                        style={{
                          backgroundColor: e.hex,
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-3xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-[#6cc255]" />
                    {" Guest Access"}
                  </p>
                  <p className="text-xs text-slate-500 mb-3">
                    Let anyone with the password download photos without creating an account.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                    <input
                      type="text"
                      value={K}
                      onChange={(e) => q(e.target.value)}
                      placeholder={
                        T.guest_access_enabled ? "Change password (leave blank to keep)" : "Set a password"
                      }
                      className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        let e = !T.guest_access_enabled;
                        if (e && !K.trim()) {
                          M("Set a password before enabling guest access.");
                          return;
                        }
                        let t = {
                          guest_access_enabled: e,
                        };
                        K.trim() && (t.guest_password = K.trim());
                        (await $(t)) && q("");
                      }}
                      disabled={W}
                      className={`px-4 py-2 text-xs font-bold rounded-lg cursor-pointer disabled:opacity-60 ${T.guest_access_enabled ? "bg-red-900/40 text-red-300 hover:bg-red-900/60" : "bg-[#6cc255] text-slate-950 hover:bg-[#7ad362]"}`}
                    >
                      {T.guest_access_enabled ? "Disable Guest Access" : "Enable Guest Access"}
                    </button>
                    {T.guest_access_enabled && K.trim() && (
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.preventDefault();
                          K.trim() &&
                            (await $({
                              guest_password: K.trim(),
                            })) &&
                            q("");
                        }}
                        disabled={W}
                        className="px-4 py-2 text-xs font-bold rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer disabled:opacity-60"
                      >
                        Update Password
                      </button>
                    )}
                  </div>
                  {T.guest_access_enabled && (
                    <p className="text-2xs text-[#6cc255] mt-2 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      {" Guest access is enabled."}
                    </p>
                  )}
                </div>
              </div>
            )}
            <div className="mt-8 p-6 sm:p-8 bg-slate-900/40 border border-slate-800 rounded-2xl">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-[#6cc255]" />
                {" Auto-Expire This Gallery"}
              </h3>
              <div className="flex items-start gap-2 mb-4 p-3 bg-amber-950/20 border border-amber-900/40 rounded-lg">
                <TriangleAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-300">
                  Heads up: once the date passes, this gallery is automatically switched offline. It
                  disappears from listings and photos can't be viewed or downloaded until you extend the date
                  or turn it back online yourself. Nothing is ever deleted.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {[30, 60, 90].map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => ye(e)}
                    disabled={B}
                    className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg hover:border-[#6cc255] cursor-pointer disabled:opacity-60"
                  >
                    {e}
                    {" days from today"}
                  </button>
                ))}
              </div>
              <form onSubmit={be} className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                <input
                  type="date"
                  value={L}
                  onChange={(e) => R(e.target.value)}
                  className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-[#6cc255]"
                />
                <button
                  type="submit"
                  disabled={B}
                  className="px-4 py-2 bg-[#6cc255] text-slate-950 text-xs font-bold rounded-lg hover:bg-[#7ad362] disabled:opacity-60 cursor-pointer"
                >
                  {B ? "Saving…" : "Set Custom Date"}
                </button>
                {T.expires_at && (
                  <button
                    type="button"
                    onClick={() => Q(null)}
                    disabled={B}
                    className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-lg hover:bg-slate-700 disabled:opacity-60 cursor-pointer"
                  >
                    Remove Expiration
                  </button>
                )}
              </form>
              {T.expires_at && (
                <p className="text-xs text-slate-400 mt-3">
                  {"Currently set to go offline on "}
                  {formatShortDate(T.expires_at)}.
                </p>
              )}
              {H && <p className="text-xs text-[#6cc255] mt-2">{H}</p>}
            </div>
            {Z && (
              <div className="mt-8 p-6 sm:p-8 bg-slate-900/40 border border-slate-800 rounded-2xl">
                <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                  <MessageSquare className="w-4 h-4 text-[#6cc255]" />
                  {" Feedback"}
                </h3>
                {_e ? (
                  <p className="text-xs text-slate-500">Loading feedback…</p>
                ) : J.length === 0 ? (
                  <p className="text-xs text-slate-500">No feedback submitted yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {J.map((e) => (
                      <li key={e.id} className="p-3 bg-slate-950/60 border border-slate-800 rounded-lg">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className="text-xs font-semibold text-slate-200">
                            {e.name || e.email || "Anonymous guest"}
                          </p>
                          <span className="text-3xs text-slate-500">{formatShortDate(e.created_at)}</span>
                        </div>
                        {e.rating && (
                          <p className="text-2xs text-amber-400 mb-1 flex items-center gap-0.5">
                            {Array.from({
                              length: 5,
                            }).map((t, n) => (
                              <Star
                                key={n}
                                className={`w-3 h-3 ${n < e.rating ? "fill-amber-400" : "text-slate-700"}`}
                              />
                            ))}
                          </p>
                        )}
                        <p className="text-xs text-slate-400">{e.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {D && (
              <div className="mt-8 p-6 sm:p-8 bg-red-950/10 border border-red-900/40 rounded-2xl">
                <h3 className="text-sm font-bold text-red-300 flex items-center gap-2 mb-3">
                  <Trash2 className="w-4 h-4" />
                  {" Danger Zone"}
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  Permanently deletes this gallery, its photos, and all associated storage objects. This
                  cannot be undone.
                </p>
                {F ? (
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-red-300">Are you sure?</span>
                    <button
                      type="button"
                      onClick={async () => {
                        if (T) {
                          P(true);
                          M("");
                          try {
                            await deleteGallery(T.id);
                            o("/admin");
                          } catch (e) {
                            M(e.message || "Could not delete gallery");
                            P(false);
                          }
                        }
                      }}
                      disabled={N}
                      className="px-4 py-2 text-xs font-bold rounded-lg bg-red-600 text-white hover:bg-red-500 disabled:opacity-60 cursor-pointer"
                    >
                      {N ? "Deleting…" : "Yes, delete permanently"}
                    </button>
                    <button
                      type="button"
                      onClick={() => I(false)}
                      className="px-4 py-2 text-xs font-bold rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => I(true)}
                    className="px-4 py-2 text-xs font-bold rounded-lg bg-red-900/40 text-red-300 hover:bg-red-900/60 cursor-pointer"
                  >
                    Delete Gallery
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
export default GallerySettings;
