/**
 * Original placeholder sprites, drawn as palette indices.
 *
 * These are not commissioned art and not traced from anywhere. A later sheet
 * replaces `paintFox` / `paintProp` by pointing `artManifest` at a PNG with
 * the same grid and the same 16 colours. Nearest-neighbour scaling happens
 * in the renderer (4× integer pixels).
 */

import { FOX_SIZE, PIXEL, PROP_SIZE } from './pixelPalette.ts';

export type SpriteGrid = number[][];

function blank(size: number): SpriteGrid {
  return Array.from({ length: size }, () => Array(size).fill(PIXEL.empty));
}

function plot(grid: SpriteGrid, x: number, y: number, color: number) {
  const size = grid.length;
  if (x < 0 || y < 0 || x >= size || y >= grid[0].length) return;
  grid[y][x] = color;
}

function disc(grid: SpriteGrid, cx: number, cy: number, radius: number, color: number) {
  const r2 = radius * radius;
  for (let y = cy - radius; y <= cy + radius; y += 1) {
    for (let x = cx - radius; x <= cx + radius; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) plot(grid, x, y, color);
    }
  }
}

function ring(grid: SpriteGrid, cx: number, cy: number, radius: number, color: number) {
  const outer = radius * radius;
  const inner = (radius - 1) * (radius - 1);
  for (let y = cy - radius; y <= cy + radius; y += 1) {
    for (let x = cx - radius; x <= cx + radius; x += 1) {
      const d = (x - cx) ** 2 + (y - cy) ** 2;
      if (d <= outer && d >= inner) plot(grid, x, y, color);
    }
  }
}

export type FoxPose = 'idle' | 'nap' | 'walk' | 'glow';

function paintBody(grid: SpriteGrid, stageScale: number, pose: FoxPose) {
  const cx = 16;
  const bodyY = pose === 'nap' ? 20 : 18;
  const r = 6 + stageScale;
  disc(grid, cx, bodyY, r + 1, PIXEL.ink);
  disc(grid, cx, bodyY, r, PIXEL.rust);
  disc(grid, cx - 1, bodyY + 1, Math.max(2, r - 3), PIXEL.foxCream);
  const headY = pose === 'nap' ? 16 : 11;
  disc(grid, cx, headY, 5 + Math.floor(stageScale / 2) , PIXEL.ink);
  disc(grid, cx, headY, 4 + Math.floor(stageScale / 2), PIXEL.rust);
  // Ears
  plot(grid, cx - 4, headY - 5, PIXEL.ink);
  plot(grid, cx - 3, headY - 6, PIXEL.ink);
  plot(grid, cx - 3, headY - 5, PIXEL.foxCream);
  plot(grid, cx + 4, headY - 5, PIXEL.ink);
  plot(grid, cx + 3, headY - 6, PIXEL.ink);
  plot(grid, cx + 3, headY - 5, PIXEL.foxCream);
  // Eyes — closed when napping
  if (pose === 'nap') {
    plot(grid, cx - 2, headY, PIXEL.ink);
    plot(grid, cx - 1, headY, PIXEL.ink);
    plot(grid, cx + 1, headY, PIXEL.ink);
    plot(grid, cx + 2, headY, PIXEL.ink);
  } else {
    plot(grid, cx - 2, headY, PIXEL.ink);
    plot(grid, cx + 2, headY, PIXEL.ink);
  }
  // Tail crescent with a cream tip
  const tailX = pose === 'walk' ? 24 : 23;
  disc(grid, tailX, bodyY - 1, 3, PIXEL.ink);
  disc(grid, tailX, bodyY - 1, 2, PIXEL.rust);
  plot(grid, tailX + 2, bodyY - 2, PIXEL.foxCream);
  if (pose === 'glow') {
    ring(grid, cx, bodyY, r + 3, PIXEL.amber);
  }
}

export function paintFox(stage: string, pose: FoxPose = 'idle'): SpriteGrid {
  const grid = blank(FOX_SIZE);
  if (stage === 'egg') {
    disc(grid, 16, 22, 6, PIXEL.wood);
    disc(grid, 16, 16, 8, PIXEL.ink);
    disc(grid, 16, 16, 7, PIXEL.apricot);
    disc(grid, 16, 15, 4, PIXEL.foxCream);
    plot(grid, 14, 14, PIXEL.rose);
    plot(grid, 18, 17, PIXEL.amber);
    return grid;
  }
  const scale = stage === 'kit' ? 0 : stage === 'cub' ? 1 : stage === 'young' ? 2 : stage === 'moon' ? 2 : 3;
  paintBody(grid, scale, pose);
  if (stage === 'moon' || stage === 'elder') {
    // Chest crescent blaze
    plot(grid, 15, 16, PIXEL.highlight);
    plot(grid, 16, 15, PIXEL.highlight);
    plot(grid, 16, 16, PIXEL.foxCream);
  }
  if (stage === 'elder') {
    plot(grid, 18, 12, PIXEL.mist);
  }
  return grid;
}

export type PropId = 'lantern' | 'lantern-off' | 'moth' | 'moon' | 'jar' | 'plant';

export function paintProp(id: PropId, lit = true): SpriteGrid {
  const grid = blank(PROP_SIZE);
  if (id === 'lantern' || id === 'lantern-off') {
    const on = id === 'lantern' && lit;
    for (let y = 4; y <= 11; y += 1) {
      plot(grid, 6, y, PIXEL.ink);
      plot(grid, 9, y, PIXEL.ink);
    }
    for (let x = 6; x <= 9; x += 1) {
      plot(grid, x, 4, PIXEL.ink);
      plot(grid, x, 11, PIXEL.ink);
    }
    const fill = on ? PIXEL.amber : PIXEL.nightDeep;
    for (let y = 5; y <= 10; y += 1) {
      plot(grid, 7, y, fill);
      plot(grid, 8, y, fill);
    }
    plot(grid, 7, 3, PIXEL.ink);
    plot(grid, 8, 3, PIXEL.ink);
    return grid;
  }
  if (id === 'moth') {
    disc(grid, 8, 8, 2, PIXEL.ink);
    disc(grid, 8, 8, 1, PIXEL.foxCream);
    plot(grid, 5, 7, PIXEL.apricot);
    plot(grid, 4, 6, PIXEL.amber);
    plot(grid, 11, 7, PIXEL.apricot);
    plot(grid, 12, 6, PIXEL.amber);
    return grid;
  }
  if (id === 'moon') {
    disc(grid, 8, 8, 5, PIXEL.ink);
    disc(grid, 8, 8, 4, PIXEL.apricot);
    disc(grid, 10, 8, 3, PIXEL.empty);
    return grid;
  }
  if (id === 'jar') {
    for (let y = 5; y <= 12; y += 1) {
      plot(grid, 5, y, PIXEL.ink);
      plot(grid, 10, y, PIXEL.ink);
    }
    for (let x = 5; x <= 10; x += 1) plot(grid, x, 12, PIXEL.ink);
    plot(grid, 6, 6, PIXEL.mist);
    plot(grid, 8, 8, PIXEL.highlight);
    return grid;
  }
  disc(grid, 8, 11, 3, PIXEL.wood);
  plot(grid, 8, 6, PIXEL.sage);
  plot(grid, 8, 5, PIXEL.sage);
  plot(grid, 7, 7, PIXEL.sage);
  plot(grid, 9, 7, PIXEL.sage);
  return grid;
}

export function gridToRows(grid: SpriteGrid): string {
  return grid.map((row) => row.join('')).join('\n');
}
