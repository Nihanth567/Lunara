/**
 * A shared promise. Both people prove it with a photo. Missing it costs
 * nothing: the fox waits, it does not sulk, and nothing already earned is lost.
 */

export const FREE_ACTIVE_PROMISES = 1;
export const PROMISE_EMBERS = 20;
export const PROMISE_GLOW = 8;

export function canStartPromise(activeCount: number, isPremium: boolean): boolean {
  if (isPremium) return true;
  return activeCount < FREE_ACTIVE_PROMISES;
}

export function promiseLimitCopy(): string {
  return 'One promise at a time is free. More is part of Lunara+. A quiet day does not take anything away.';
}

export type PromiseProgress = 'open' | 'waiting' | 'kept';

/** Kept only when every member has a proof. One proof is a wait, not a failure. */
export function promiseProgress(proofUserIds: string[], memberIds: string[]): PromiseProgress {
  const members = [...new Set(memberIds.filter(Boolean))];
  if (members.length < 2) return 'open';
  const proved = new Set(proofUserIds);
  if (members.every((id) => proved.has(id))) return 'kept';
  if (members.some((id) => proved.has(id))) return 'waiting';
  return 'open';
}

export function promiseCopy(progress: PromiseProgress): string {
  if (progress === 'kept') return 'You both kept it. The fox is a little warmer.';
  if (progress === 'waiting') return 'The fox is by the door. No rush — a quiet day changes nothing.';
  return 'A small thing you both said you would do.';
}

/** The one nudge. It does not mention failure, streaks, or hunger. */
export function promiseNudgeCopy(): string {
  return 'The fox is by the door, whenever you like.';
}

export function promiseGrantKey(promiseId: string): string {
  return `promise:${promiseId}`;
}
