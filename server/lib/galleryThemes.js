/**
 * "Look & feel" for the client-facing gallery content (title, photo grid,
 * action buttons) — separate from EditGenlx's own branded chrome (nav,
 * claim box), which always stays on-brand regardless of a gallery's theme.
 *
 * Preset classes are complete literal strings (never built with template
 * interpolation) so Tailwind's build-time scanner can find them.
 */
export const GALLERY_PRESETS = [
  {
    value: 'classic',
    label: 'Classic',
    description: 'Balanced and timeless',
    title: 'text-3xl sm:text-4xl font-bold text-white tracking-normal',
    gridGap: 'gap-4 sm:gap-6',
    cardRadius: 'rounded-md',
    cardBorder: 'border',
    accentBorder: false,
  },
  {
    value: 'fine',
    label: 'Fine',
    description: 'Refined, light, lots of air',
    title: 'text-3xl sm:text-4xl font-light text-white tracking-wide',
    gridGap: 'gap-6 sm:gap-8',
    cardRadius: 'rounded-lg',
    cardBorder: 'border',
    accentBorder: false,
  },
  {
    value: 'minimal',
    label: 'Minimal',
    description: 'Sharp corners, no borders',
    title: 'text-2xl sm:text-3xl font-semibold text-white tracking-tight',
    gridGap: 'gap-2 sm:gap-3',
    cardRadius: 'rounded-none',
    cardBorder: 'border-0',
    accentBorder: false,
  },
  {
    value: 'airy',
    label: 'Airy',
    description: 'Generous whitespace, soft edges',
    title: 'text-3xl sm:text-5xl font-extralight text-white tracking-wide',
    gridGap: 'gap-8 sm:gap-10',
    cardRadius: 'rounded-2xl',
    cardBorder: 'border',
    accentBorder: false,
  },
  {
    value: 'spotlight',
    label: 'Spotlight',
    description: 'Bold, dramatic, high contrast',
    title: 'text-3xl sm:text-5xl font-black text-white tracking-widest uppercase',
    gridGap: 'gap-3 sm:gap-4',
    cardRadius: 'rounded-xl',
    cardBorder: 'border-2',
    accentBorder: true,
  },
  {
    value: 'editorial',
    label: 'Editorial',
    description: 'Magazine-style, structured',
    title: 'text-3xl sm:text-4xl font-bold text-white tracking-tight italic',
    gridGap: 'gap-5 sm:gap-6',
    cardRadius: 'rounded-md',
    cardBorder: 'border',
    accentBorder: false,
  },
  {
    value: 'expressive',
    label: 'Expressive',
    description: 'Big, colorful, rounded',
    title: 'text-3xl sm:text-5xl font-extrabold text-white tracking-wide',
    gridGap: 'gap-4 sm:gap-5',
    cardRadius: 'rounded-3xl',
    cardBorder: 'border-2',
    accentBorder: true,
  },
  {
    value: 'folk',
    label: 'Folk',
    description: 'Warm, cozy, rounded',
    title: 'text-2xl sm:text-4xl font-semibold text-white tracking-normal',
    gridGap: 'gap-5 sm:gap-6',
    cardRadius: 'rounded-2xl',
    cardBorder: 'border',
    accentBorder: false,
  },
  {
    value: 'soft',
    label: 'Soft',
    description: 'Gentle, low contrast',
    title: 'text-2xl sm:text-4xl font-medium text-white/90 tracking-wide',
    gridGap: 'gap-4 sm:gap-5',
    cardRadius: 'rounded-2xl',
    cardBorder: 'border',
    accentBorder: false,
  },
];

export const GALLERY_PALETTES = [
  { value: 'signature', label: 'Signature', hex: '#6cc255' },
  { value: 'mono', label: 'Mono', hex: '#e2e8f0' },
  { value: 'noir', label: 'Noir', hex: '#f8fafc' },
  { value: 'warm', label: 'Warm', hex: '#d97706' },
  { value: 'rose', label: 'Rose', hex: '#e11d48' },
  { value: 'sage', label: 'Sage', hex: '#84a98c' },
  { value: 'ocean', label: 'Ocean', hex: '#0ea5e9' },
  { value: 'slate', label: 'Slate', hex: '#94a3b8' },
  { value: 'olive', label: 'Olive', hex: '#a1a83a' },
  { value: 'blush', label: 'Blush', hex: '#f472b6' },
];

export const HERO_EFFECTS = [
  { value: 'fade', label: 'Crossfade', description: 'Smooth fade between images' },
  { value: 'kenburns', label: 'Ken Burns', description: 'Slow zoom on each image' },
  { value: 'slide', label: 'Slide', description: 'Images drift in as they change' },
  { value: 'blur', label: 'Blur In', description: 'Comes into focus as it fades in' },
  { value: 'pan', label: 'Pan', description: 'Slow side-to-side drift across each image' },
];

export const MAX_HERO_IMAGES = 6;

// Freeform focal point + zoom, stored as "X% Y% Z" — a CSS object-position
// percentage pair plus a zoom multiplier (1 = no zoom, up to MAX_HERO_ZOOM),
// set by dragging/resizing the crop box on the actual image in
// FocalPointPicker.jsx. The trailing zoom token is optional for backward
// compatibility with earlier "X% Y%"-only values, defaulting to 1.
export const DEFAULT_FOCAL_POINT = '50% 50% 1';
export const MIN_HERO_ZOOM = 1;
export const MAX_HERO_ZOOM = 3;
const FOCAL_POINT_RE = /^(\d{1,3}(?:\.\d+)?)% (\d{1,3}(?:\.\d+)?)%(?: (\d(?:\.\d+)?))?$/;

export function isValidFocalPoint(value) {
  if (typeof value !== 'string') return false;
  return FOCAL_POINT_RE.test(value);
}

export function sanitizeFocalPoint(value) {
  if (!isValidFocalPoint(value)) return DEFAULT_FOCAL_POINT;
  const { x, y, zoom } = parseFocalPoint(value);
  return `${x}% ${y}% ${zoom}`;
}

/** Parses "X% Y%" or "X% Y% Z" into clamped { x, y, zoom }. */
export function parseFocalPoint(value) {
  const m = typeof value === 'string' && value.match(FOCAL_POINT_RE);
  if (!m) return { x: 50, y: 50, zoom: 1 };
  return {
    x: Math.min(100, Math.max(0, Number(m[1]))),
    y: Math.min(100, Math.max(0, Number(m[2]))),
    zoom: m[3] === undefined ? 1 : Math.min(MAX_HERO_ZOOM, Math.max(MIN_HERO_ZOOM, Number(m[3]))),
  };
}

/** Ready-to-spread inline style for an `object-cover` image using a stored focal point. */
export function focalPointStyle(value) {
  const { x, y, zoom } = parseFocalPoint(value);
  return {
    objectPosition: `${x}% ${y}%`,
    transform: zoom !== 1 ? `scale(${zoom})` : undefined,
    transformOrigin: `${x}% ${y}%`,
  };
}

export function getPresetConfig(value) {
  return GALLERY_PRESETS.find((p) => p.value === value) || GALLERY_PRESETS[0];
}

export function getPaletteHex(value) {
  return GALLERY_PALETTES.find((p) => p.value === value)?.hex || GALLERY_PALETTES[0].hex;
}
