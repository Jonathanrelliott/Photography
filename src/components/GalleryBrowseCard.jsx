import { ArrowUpRight, CalendarDays, Camera, Star, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { FadeInImage } from "./FadeInImage.jsx";
import { formatDate } from "../lib/dates.js";
import { DEFAULT_ASPECT_RATIO } from "../lib/photoAspect.js";
export function GalleryBrowseCard(e) {
  let { item: r, featured: d, linkTo: h, onImageError: g } = e,
    _ = d !== undefined && d,
    v = h === undefined || h,
    y = r.banner_image_url || r.cover_preview_url,
    b = `group relative block overflow-hidden rounded-2xl border bg-slate-900/40 shadow-[0_20px_50px_rgba(0,0,0,0.4)] transition-[border-color,translate,box-shadow] duration-500 ${v ? "hover:-translate-y-1.5 hover:shadow-[0_30px_70px_rgba(0,0,0,0.55)] cursor-pointer" : ""} ${_ ? "border-accent/40 hover:border-accent" : "border-slate-800/80 hover:border-accent/60"}`,
    x = {
      aspectRatio: DEFAULT_ASPECT_RATIO,
    };
  let S = x,
    C = y ? (
      <FadeInImage
        src={y}
        alt={r.title}
        onError={g}
        loading="lazy"
        decoding="async"
        imgClassName="object-cover group-hover:scale-[1.06]"
      />
    ) : (
      <div className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-slate-800 to-slate-950">
        <Camera className="w-8 h-8 text-slate-700" />
      </div>
    );
  let E = _ ? (
    <span className="flex items-center gap-1 bg-accent text-ink px-2.5 py-1 rounded-full text-3xs font-extrabold tracking-wider uppercase shadow-[0_0_16px_rgba(108,194,85,0.45)]">
      <Star className="w-3 h-3 fill-current" />
      {" Featured"}
    </span>
  ) : (
    <span />
  );
  let D = r.gallery_type && (
    <div className="bg-ink/70 backdrop-blur-md border border-cream/15 text-accent px-2.5 py-1 rounded-full text-3xs font-bold tracking-wider uppercase">
      {r.gallery_type}
    </div>
  );
  let A = `font-varsity text-cream group-hover:text-accent transition-colors ${_ ? "text-xl" : "text-lg"}`;
  let M = r.team_name && (
    <span className="flex items-center gap-1">
      <Users className="w-3 h-3 text-accent" /> {r.team_name}
    </span>
  );
  let N = r.session_date && (
    <span className="flex items-center gap-1">
      <CalendarDays className="w-3 h-3 text-accent" /> {formatDate(r.session_date)}
    </span>
  );
  let F = r.photo_count ?? 0;
  let z = v && (
    <span
      className="absolute top-12 right-3 p-2 rounded-full bg-accent text-ink scale-0 rotate-45 group-hover:scale-100 group-hover:rotate-0 transition-transform duration-500"
      aria-hidden="true"
    >
      <ArrowUpRight className="w-4 h-4" />
    </span>
  );
  let B = (
    <>
      {C}
      <div className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/25 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
        {E}
        {D}
      </div>
      <div className="absolute inset-x-0 bottom-0 p-5">
        <span
          className="block h-0.5 w-10 bg-accent mb-3 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500"
          aria-hidden="true"
        />
        <h3 className={A}>{r.title}</h3>
        <div className="grid grid-rows-[1fr] pointer-fine:grid-rows-[0fr] pointer-fine:group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-out">
          <div className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1.5 text-2xs text-cream/70 pointer-fine:translate-y-2 pointer-fine:opacity-0 pointer-fine:group-hover:translate-y-0 pointer-fine:group-hover:opacity-100 transition-[opacity,translate] duration-500">
              {M}
              {N}
              <span className="flex items-center gap-1">
                <Camera className="w-3 h-3 text-accent" /> {F}
                {" photos"}
              </span>
            </div>
          </div>
        </div>
      </div>
      {z}
    </>
  );
  let V = B;
  if (!v) {
    return (
      <div className={b} style={S}>
        {V}
      </div>
    );
  }
  let H = `/galleries/${r.slug}`,
    U = `${b} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`;
  return (
    <Link to={H} className={U} style={S}>
      {V}
    </Link>
  );
}
