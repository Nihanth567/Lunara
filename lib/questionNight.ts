/**
 * A question night starts at 05:00 local, not midnight.
 *
 * For a couple, the night follows the earlier of the two 05:00 boundaries:
 * the partner further east reaches 05:00 first, and that is when the shared
 * night rolls. Until a partner exists, the writer's own offset is enough.
 *
 * Offset is minutes east of UTC (Tokyo 540, Los Angeles -480).
 */

const MINUTE_MS = 60_000;
const HOUR = 5;

export function questionDateForOffset(nowUtcMs: number, offsetMinutes: number): string {
  const local = new Date(nowUtcMs + offsetMinutes * MINUTE_MS);
  let year = local.getUTCFullYear();
  let month = local.getUTCMonth();
  let day = local.getUTCDate();
  if (local.getUTCHours() < HOUR) {
    const prev = new Date(Date.UTC(year, month, day));
    prev.setUTCDate(prev.getUTCDate() - 1);
    year = prev.getUTCFullYear();
    month = prev.getUTCMonth();
    day = prev.getUTCDate();
  }
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

/** The night that has already started, which is the later calendar date when the partners disagree. */
export function coupleQuestionNight(nowUtcMs: number, offsetA: number, offsetB: number | null): string {
  const mine = questionDateForOffset(nowUtcMs, offsetA);
  if (offsetB == null) return mine;
  const theirs = questionDateForOffset(nowUtcMs, offsetB);
  return mine > theirs ? mine : theirs;
}

/** 05:00 local on the morning after `nightDate`, plus 48 hours. */
export function pendingExpiresAt(nightDate: string, offsetMinutes: number): number {
  const [year, month, day] = nightDate.split('-').map(Number);
  const boundaryUtc = Date.UTC(year, month - 1, day + 1, HOUR, 0, 0) - offsetMinutes * MINUTE_MS;
  return boundaryUtc + 48 * 60 * 60 * 1000;
}

export function pendingStillValid(nightDate: string, offsetMinutes: number, nowUtcMs: number): boolean {
  return nowUtcMs < pendingExpiresAt(nightDate, offsetMinutes);
}

export interface SoloAnswer {
  userId: string;
  nightDate: string;
  promptKey: string;
  answer: string;
  createdAt: number;
  offsetMinutes: number;
}

export function soloCanAttach(solo: SoloAnswer | null, nowUtcMs: number): boolean {
  if (!solo || !solo.answer.trim()) return false;
  return pendingStillValid(solo.nightDate, solo.offsetMinutes, nowUtcMs);
}

/** A valid solo answer attaches to the couple. The reveal waits until the partner has answered too. */
export function soloReveal(input: { solo: SoloAnswer | null; nowUtcMs: number; partnerAnswered: boolean }): {
  attached: boolean;
  reveal: boolean;
  expired: boolean;
} {
  if (!input.solo) return { attached: false, reveal: false, expired: false };
  const attached = soloCanAttach(input.solo, input.nowUtcMs);
  return {
    attached,
    reveal: attached && input.partnerAnswered,
    expired: !attached,
  };
}
