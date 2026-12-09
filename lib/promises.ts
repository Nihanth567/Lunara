/**
 * A shared promise. Photo mode finishes when both have a photo.
 * Tick mode finishes when both have ticked. A missed window is "Not this time".
 */

export const FREE_ACTIVE_PROMISES = 1;

export type PromiseMode = 'photo' | 'tick';
export type PromiseTimeframe = 'week' | 'month' | 'none';

export function canStartPromise(activeCount: number, isPremium: boolean): boolean {
  if (isPremium) return true;
  return activeCount < FREE_ACTIVE_PROMISES;
}

export function promiseLimitCopy(): string {
  return 'You have one promise going. With Lunara Plus you can keep as many as you like.';
}

export type PromiseProgress = 'open' | 'waiting' | 'kept' | 'missed';

export function timeframeLabel(timeframe: PromiseTimeframe): string {
  if (timeframe === 'month') return 'This month';
  if (timeframe === 'none') return 'No rush';
  return 'This week';
}

/** The end of the window, or null when there is no rush. `createdAt` is ISO. */
export function timeframeEnds(timeframe: PromiseTimeframe, createdAt: string): string | null {
  if (timeframe === 'none') return null;
  const start = new Date(createdAt);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  end.setUTCDate(end.getUTCDate() + (timeframe === 'month' ? 30 : 7));
  const mm = String(end.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(end.getUTCDate()).padStart(2, '0');
  return `${end.getUTCFullYear()}-${mm}-${dd}`;
}

export function promiseProgress(input: {
  proofUserIds: string[];
  memberIds: string[];
  mode: PromiseMode;
  timeframe: PromiseTimeframe;
  createdAt: string;
  today: string;
}): PromiseProgress {
  const members = [...new Set(input.memberIds.filter(Boolean))];
  const proved = new Set(input.proofUserIds);
  if (members.length >= 2 && members.every((id) => proved.has(id))) return 'kept';
  const ends = timeframeEnds(input.timeframe, input.createdAt);
  if (ends && input.today > ends) return 'missed';
  if (members.some((id) => proved.has(id))) return 'waiting';
  return 'open';
}

export function promiseStatusCopy(progress: PromiseProgress, partner: string, mine: boolean): string {
  if (progress === 'kept') return 'Kept, together';
  if (progress === 'missed') return 'Not this time';
  if (progress === 'waiting') return mine ? 'You did yours' : `${partner} did theirs`;
  return 'Open';
}

export function promiseNudgeCopy(me: string, title: string): string {
  const short = title.trim().length > 0 && title.trim().length < 40 ? `'${title.trim()}'` : 'a promise';
  return `${me} did their part of ${short}.`;
}

export function promiseCreatedCopy(me: string, title: string): string {
  const trimmed = title.trim();
  if (trimmed.length > 0 && trimmed.length < 40) return `${me} made a promise: ${trimmed}`;
  return `${me} made a promise: a new promise`;
}
