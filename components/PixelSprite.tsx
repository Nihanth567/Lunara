import React from 'react';
import { Canvas, Rect } from '@shopify/react-native-skia';
import { PIXEL_SCALE, pixelHex } from '@/lib/pixelPalette';
import type { SpriteGrid } from '@/lib/pixelSprites';

/**
 * Integer-scaled pixels. No smoothing: a 32×32 sprite at 4× is 128 pt,
 * which is the Loft fox size in the spec.
 */
export function PixelSprite({
  grid,
  scale = PIXEL_SCALE,
}: {
  grid: SpriteGrid;
  scale?: number;
}) {
  const size = grid.length * scale;
  const rects: React.ReactElement[] = [];
  for (let y = 0; y < grid.length; y += 1) {
    for (let x = 0; x < grid[y].length; x += 1) {
      const index = grid[y][x];
      if (!index) continue;
      rects.push(
        <Rect
          key={`${x}-${y}`}
          x={x * scale}
          y={y * scale}
          width={scale}
          height={scale}
          color={pixelHex(index)}
        />,
      );
    }
  }
  return (
    <Canvas style={{ width: size, height: size }}>
      {rects}
    </Canvas>
  );
}
