/**
 * One subscription, two people, and what happens when they unpair.
 *
 * The purchaser keeps the store subscription on their own profile. The
 * partner who was covered by it loses premium the moment the couple link
 * breaks. The purchaser cannot cover a new partner until the cooldown ends.
 */

export const PREMIUM_COOLDOWN_DAYS = 7;

export function cooldownUntil(unpairedAtIso: string): string {
  const start = new Date(unpairedAtIso);
  if (Number.isNaN(start.getTime())) return unpairedAtIso;
  start.setDate(start.getDate() + PREMIUM_COOLDOWN_DAYS);
  return start.toISOString();
}

export function canCoverNewPartner(cooldownUntilIso: string | null, nowIso: string): boolean {
  if (!cooldownUntilIso) return true;
  const until = new Date(cooldownUntilIso).getTime();
  const now = new Date(nowIso).getTime();
  if (Number.isNaN(until) || Number.isNaN(now)) return false;
  return now >= until;
}

/**
 * After the couple splits. The purchaser's own subscription stays. Anyone who
 * was only covered through the couple is no longer premium.
 */
export function premiumAfterUnpair(input: { paidForThePlan: boolean }): boolean {
  return input.paidForThePlan;
}
