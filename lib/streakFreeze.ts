/**
 * Streak freezes — a night that rests, rather than a night that failed.
 *
 * Two a month, for every couple, from the first day. They are not earned by
 * checking in, and they are not sold. Apple 3.1.2(a) forbids gating what
 * someone paid for behind a check-in count; a freeze is a kindness on top of
 * the streak, not a key to the product.
 */

import { addDays, computeStreakState, daysBetween } from './streak.ts';

export const FREEZE_CAP = 2;
export const FREEZE_WINDOW_DAYS = 30;

/** How many freezes are still unused in the rolling month ending on `today`. */
export function freezesRemaining(freezeDates: string[], today: string): number {
  const used = freezeDates.filter((date) => {
    const age = daysBetween(date, today);
    return age >= 0 && age <= FREEZE_WINDOW_DAYS;
  }).length;
  return Math.max(0, FREEZE_CAP - used);
}

/**
 * The missed night a freeze would actually help: the most recent one, inside
 * two weeks, that makes the current run longer. Today is never a candidate —
 * tonight is still open.
 */
export function suggestFreezeDate(
  completed: string[],
  freezes: string[],
  today: string,
): string | null {
  const before = computeStreakState(completed, today, freezes).current;
  let best: string | null = null;
  let bestStreak = before;
  for (let ago = 1; ago <= 14; ago += 1) {
    const date = addDays(today, -ago);
    if (completed.includes(date) || freezes.includes(date)) continue;
    const next = computeStreakState(completed, today, [...freezes, date]).current;
    if (next > bestStreak) {
      bestStreak = next;
      best = date;
    }
  }
  return best;
}

export function freezeOfferCopy(remaining: number): { title: string; body: string } {
  const left =
    remaining === 1 ? 'One rest left this month.' : `${remaining} rests left this month.`;
  return {
    title: 'A quiet night can rest',
    body: `${left} It keeps your streak waiting, not lost. Nothing is asked of you if you leave it.`,
  };
}
