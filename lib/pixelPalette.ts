/**
 * The Lantern Loft palette — 16 colours, derived from the hand-inked set in
 * the game-design spec (section 9.3) and closed for pixel art (section 10.4).
 *
 * Index 0 is empty. Every other index is a flat fill. Rust is for the fox
 * only, never for text. Placeholder sprites and any later commissioned sheets
 * must use these indices so a file swap does not invent new colours.
 */

export const PIXEL = {
  empty: 0,
  ink: 1,
  night: 2,
  dusk: 3,
  cream: 4,
  amber: 5,
  apricot: 6,
  rust: 7,
  foxCream: 8,
  rose: 9,
  sage: 10,
  mist: 11,
  wood: 12,
  plum: 13,
  nightDeep: 14,
  highlight: 15,
} as const;

/** Hex for each index. Index 0 is fully transparent. */
export const PIXEL_HEX = [
  '#00000000',
  '#1B1535',
  '#2A2566',
  '#4B3F94',
  '#FFF3DC',
  '#FFB547',
  '#FFD08A',
  '#E9743A',
  '#FFE7C4',
  '#F26B8A',
  '#7FBF9E',
  '#8FCBEA',
  '#8C5A45',
  '#6E2F4F',
  '#16133A',
  '#FFF9EE',
] as const;

export const PIXEL_SCALE = 4;
export const FOX_SIZE = 32;
export const PROP_SIZE = 16;

export function pixelHex(index: number): string {
  return PIXEL_HEX[index] ?? PIXEL_HEX[PIXEL.empty];
}
