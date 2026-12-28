// Stand-in artwork for products and categories that have no uploaded image.
// The drawing is picked from the name, the colour from the slug, so the same
// product always looks the same wherever it appears.

export const ART_PALETTES = [
  { bg: "#cdeefb", accent: "#12aeea", deep: "#0b6f99" },
  { bg: "#fbd3e6", accent: "#ec1e85", deep: "#a50d5b" },
  { bg: "#fff0a3", accent: "#ffc400", deep: "#8a6500" },
  { bg: "#d3efd9", accent: "#1fb46a", deep: "#0f6b3e" },
  { bg: "#dedafa", accent: "#6a56e8", deep: "#3d2fa8" },
  { bg: "#ffdcc6", accent: "#f4662a", deep: "#a23c0f" },
] as const;

export type ArtPalette = (typeof ART_PALETTES)[number];

export type ArtMotif =
  | "cards"
  | "sheets"
  | "fold"
  | "poster"
  | "banner"
  | "stickers"
  | "roll"
  | "stationery"
  | "pad"
  | "sheet";

// First match wins, so the more specific words come first: a "roller banner"
// is a banner, "labels on rolls" is a roll.
const MOTIF_KEYWORDS: readonly [ArtMotif, RegExp][] = [
  ["banner", /banner|pull.?up|roll.?up|flag/],
  ["roll", /\broll|\breel/],
  ["stickers", /sticker|label|decal/],
  ["cards", /card|invit/],
  ["fold", /fold|brochure|booklet|menu/],
  ["pad", /pad\b|pads\b|notebook|calendar/],
  ["stationery", /letterhead|stationery|compliment|envelope/],
  ["poster", /poster|board|canvas|sign/],
  ["sheets", /flyer|leaflet|sheet/],
];

function motifFromText(text: string): ArtMotif | null {
  const lower = text.toLowerCase();
  for (const [motif, pattern] of MOTIF_KEYWORDS) {
    if (pattern.test(lower)) return motif;
  }
  return null;
}

/** Picks a drawing from the product name, falling back to its categories. */
export function motifFor(name: string, categorySlugs: string[] = []): ArtMotif {
  return (
    motifFromText(name) ??
    categorySlugs.map(motifFromText).find((motif) => motif !== null) ??
    "sheet"
  );
}

/** A stable colour for a slug. Pass `index` to walk the palette in order instead. */
export function paletteFor(slug: string, index?: number): ArtPalette {
  if (index !== undefined) return ART_PALETTES[index % ART_PALETTES.length];
  let hash = 0;
  for (let i = 0; i < slug.length; i += 1) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return ART_PALETTES[hash % ART_PALETTES.length];
}
