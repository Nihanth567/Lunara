/**
 * The only door art uses.
 *
 * Placeholder painters live here. Commissioned PNGs replace a painter by
 * setting `source` to `{ kind: 'png', path }` later; screens should not
 * import a sprite file directly.
 */

import { paintFox, paintProp, type FoxPose, type PropId } from './pixelSprites.ts';
import type { SpriteGrid } from './pixelSprites.ts';

export type ArtId =
  | `fox.${string}.${FoxPose}`
  | `prop.${PropId}`;

export function artSprite(id: string): SpriteGrid | null {
  if (id.startsWith('fox.')) {
    const [, stage, pose] = id.split('.');
    return paintFox(stage, (pose as FoxPose) || 'idle');
  }
  if (id.startsWith('prop.')) {
    const prop = id.slice('prop.'.length) as PropId;
    return paintProp(prop);
  }
  return null;
}

export const ART = {
  fox: (stage: string, pose: FoxPose = 'idle') => artSprite(`fox.${stage}.${pose}`),
  prop: (id: PropId) => artSprite(`prop.${id}`),
};
