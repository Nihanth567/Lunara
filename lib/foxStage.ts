/**
 * Fox growth, derived from cumulative shared nights.
 *
 * A stage never goes backwards: the input is the count of nights both
 * partners finished, the same number as together-points, not the streak.
 * A missed night does not change the stage. The fox naps; it does not shrink,
 * die, or look disappointed.
 */

export type FoxStageId = 'egg' | 'kit' | 'cub' | 'young' | 'moon' | 'elder';

export interface FoxStage {
  id: FoxStageId;
  /** Shared nights required to be in this stage. */
  nights: number;
  label: string;
  /** What the Loft quietly gains. Cosmetic, never a gate on the ritual. */
  loft: string;
}

export const FOX_STAGES: FoxStage[] = [
  { id: 'egg', nights: 0, label: 'Egg', loft: 'The attic' },
  { id: 'kit', nights: 1, label: 'Kit', loft: 'The window and three lanterns' },
  { id: 'cub', nights: 8, label: 'Cub', loft: 'A perch for the postmoth' },
  { id: 'young', nights: 24, label: 'Young fox', loft: 'The balcony' },
  { id: 'moon', nights: 50, label: 'Moon fox', loft: 'A little garden' },
  { id: 'elder', nights: 100, label: 'Elder', loft: 'The telescope nook' },
];

export function foxStage(sharedNights: number): FoxStage {
  const nights = Number.isFinite(sharedNights) ? Math.max(0, Math.floor(sharedNights)) : 0;
  let current = FOX_STAGES[0];
  for (const stage of FOX_STAGES) {
    if (nights >= stage.nights) current = stage;
  }
  return current;
}

export function nextFoxStage(sharedNights: number): FoxStage | null {
  const current = foxStage(sharedNights);
  const index = FOX_STAGES.findIndex((stage) => stage.id === current.id);
  return FOX_STAGES[index + 1] ?? null;
}

/** What a missed night may say. Never a scolding. */
export function napLine(): string {
  return 'The fox is napping. It will be here when you are.';
}
