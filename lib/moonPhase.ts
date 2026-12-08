/**
 * Moon phase from the synodic month. Epoch is the new moon of 2000-01-06 18:14 UTC.
 * Full moon is the half-cycle. A night counts when it falls within a day of that peak.
 */

export const SYNODIC_DAYS = 29.530588853;
export const NEW_MOON_EPOCH_MS = Date.UTC(2000, 0, 6, 18, 14, 0);
const DAY_MS = 86_400_000;

export function moonPhaseFraction(date: Date): number {
  const days = (date.getTime() - NEW_MOON_EPOCH_MS) / DAY_MS;
  let fraction = (days % SYNODIC_DAYS) / SYNODIC_DAYS;
  if (fraction < 0) fraction += 1;
  return fraction;
}

/** Signed days from `date` to the nearest full moon (phase 0.5). */
export function daysToFullMoon(date: Date): number {
  const fraction = moonPhaseFraction(date);
  let delta = 0.5 - fraction;
  if (delta > 0.5) delta -= 1;
  if (delta < -0.5) delta += 1;
  return delta * SYNODIC_DAYS;
}

export function isFullMoon(date: Date, windowDays = 1): boolean {
  return Math.abs(daysToFullMoon(date)) <= windowDays;
}

export function nextFullMoon(from: Date): Date {
  const days = daysToFullMoon(from);
  const ahead = days >= 0 ? days : days + SYNODIC_DAYS;
  return new Date(from.getTime() + ahead * DAY_MS);
}
