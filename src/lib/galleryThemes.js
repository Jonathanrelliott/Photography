export const TITLE_STYLES = [
  {
    value: "classic",
    label: "Classic",
    description: "Balanced and timeless",
    title: "text-3xl sm:text-4xl font-bold text-white tracking-normal",
    gridGap: "gap-4 sm:gap-6",
    cardRadius: "rounded-md",
    cardBorder: "border",
    accentBorder: false,
  },
  {
    value: "fine",
    label: "Fine",
    description: "Refined, light, lots of air",
    title: "text-3xl sm:text-4xl font-light text-white tracking-wide",
    gridGap: "gap-6 sm:gap-8",
    cardRadius: "rounded-lg",
    cardBorder: "border",
    accentBorder: false,
  },
  {
    value: "minimal",
    label: "Minimal",
    description: "Sharp corners, no borders",
    title: "text-2xl sm:text-3xl font-semibold text-white tracking-tight",
    gridGap: "gap-2 sm:gap-3",
    cardRadius: "rounded-none",
    cardBorder: "border-0",
    accentBorder: false,
  },
  {
    value: "airy",
    label: "Airy",
    description: "Generous whitespace, soft edges",
    title: "text-3xl sm:text-5xl font-extralight text-white tracking-wide",
    gridGap: "gap-8 sm:gap-10",
    cardRadius: "rounded-2xl",
    cardBorder: "border",
    accentBorder: false,
  },
  {
    value: "spotlight",
    label: "Spotlight",
    description: "Bold, dramatic, high contrast",
    title: "text-3xl sm:text-5xl font-black text-white tracking-widest uppercase",
    gridGap: "gap-3 sm:gap-4",
    cardRadius: "rounded-xl",
    cardBorder: "border-2",
    accentBorder: true,
  },
  {
    value: "editorial",
    label: "Editorial",
    description: "Magazine-style, structured",
    title: "text-3xl sm:text-4xl font-bold text-white tracking-tight italic",
    gridGap: "gap-5 sm:gap-6",
    cardRadius: "rounded-md",
    cardBorder: "border",
    accentBorder: false,
  },
  {
    value: "expressive",
    label: "Expressive",
    description: "Big, colorful, rounded",
    title: "text-3xl sm:text-5xl font-extrabold text-white tracking-wide",
    gridGap: "gap-4 sm:gap-5",
    cardRadius: "rounded-3xl",
    cardBorder: "border-2",
    accentBorder: true,
  },
  {
    value: "folk",
    label: "Folk",
    description: "Warm, cozy, rounded",
    title: "text-2xl sm:text-4xl font-semibold text-white tracking-normal",
    gridGap: "gap-5 sm:gap-6",
    cardRadius: "rounded-2xl",
    cardBorder: "border",
    accentBorder: false,
  },
  {
    value: "soft",
    label: "Soft",
    description: "Gentle, low contrast",
    title: "text-2xl sm:text-4xl font-medium text-white/90 tracking-wide",
    gridGap: "gap-4 sm:gap-5",
    cardRadius: "rounded-2xl",
    cardBorder: "border",
    accentBorder: false,
  },
];
export const ACCENT_COLORS = [
  {
    value: "signature",
    label: "Signature",
    hex: "#6cc255",
  },
  {
    value: "mono",
    label: "Mono",
    hex: "#e2e8f0",
  },
  {
    value: "noir",
    label: "Noir",
    hex: "#f8fafc",
  },
  {
    value: "warm",
    label: "Warm",
    hex: "#d97706",
  },
  {
    value: "rose",
    label: "Rose",
    hex: "#e11d48",
  },
  {
    value: "sage",
    label: "Sage",
    hex: "#84a98c",
  },
  {
    value: "ocean",
    label: "Ocean",
    hex: "#0ea5e9",
  },
  {
    value: "slate",
    label: "Slate",
    hex: "#94a3b8",
  },
  {
    value: "olive",
    label: "Olive",
    hex: "#a1a83a",
  },
  {
    value: "blush",
    label: "Blush",
    hex: "#f472b6",
  },
];
export const SLIDESHOW_EFFECTS = [
  {
    value: "fade",
    label: "Crossfade",
    description: "Smooth fade between images",
  },
  {
    value: "kenburns",
    label: "Ken Burns",
    description: "Slow zoom on each image",
  },
  {
    value: "slide",
    label: "Slide",
    description: "Images drift in as they change",
  },
  {
    value: "blur",
    label: "Blur In",
    description: "Comes into focus as it fades in",
  },
  {
    value: "pan",
    label: "Pan",
    description: "Slow side-to-side drift across each image",
  },
];
export const DEFAULT_FOCAL_POINT = "50% 50% 1";
const i = /^(\d{1,3}(?:\.\d+)?)% (\d{1,3}(?:\.\d+)?)%(?: (\d(?:\.\d+)?))?$/;
export function parseFocalPoint(e) {
  let t = typeof e == "string" && e.match(i);
  return t
    ? {
        x: Math.min(100, Math.max(0, Number(t[1]))),
        y: Math.min(100, Math.max(0, Number(t[2]))),
        zoom: t[3] === undefined ? 1 : Math.min(3, Math.max(1, Number(t[3]))),
      }
    : {
        x: 50,
        y: 50,
        zoom: 1,
      };
}
export function focalStyle(e) {
  let { x: t, y: n, zoom: r } = parseFocalPoint(e);
  return {
    objectPosition: `${t}% ${n}%`,
    transform: r === 1 ? undefined : `scale(${r})`,
    transformOrigin: `${t}% ${n}%`,
  };
}
export function getTitleStyle(t) {
  return TITLE_STYLES.find((e) => e.value === t) || TITLE_STYLES[0];
}
export function accentHex(e) {
  return ACCENT_COLORS.find((t) => t.value === e)?.hex || ACCENT_COLORS[0].hex;
}
