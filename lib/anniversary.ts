/**
 * Anniversary reminders. The date is one the couple typed, and the notice is
 * a local notification that only exists while reminders are on. It is not a
 * promotion, and it never mentions a subscription.
 */

import { toDateKey } from './streak.ts';

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function dateInYear(year: number, month: number, day: number): string {
  const clamped = Math.min(day, daysInMonth(year, month));
  return toDateKey(new Date(year, month - 1, clamped));
}

/** A real calendar day, not in the future, or null. */
export function parseTogetherSince(raw: string, today: string): string | null {
  const match = DATE_RE.exec(raw.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const parsed = new Date(year, month - 1, day);
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) {
    return null;
  }
  const key = toDateKey(parsed);
  if (key > today) return null;
  return key;
}

export interface Anniversary {
  date: string;
  years: number;
}

/**
 * The next anniversary on or after `today`. February 29 lands on the 28th in
 * a year that has no 29th. A date in the future, or one that is not a date,
 * returns null.
 */
export function nextAnniversary(togetherSince: string, today: string): Anniversary | null {
  const since = parseTogetherSince(togetherSince, today) ?? null;
  // parseTogetherSince rejects the future. A malformed string is null too.
  if (!since) {
    if (!DATE_RE.test(togetherSince.trim())) return null;
    return null;
  }
  const year = Number(since.slice(0, 4));
  const month = Number(since.slice(5, 7));
  const day = Number(since.slice(8, 10));
  // The first anniversary is one year after the date, then each year after
  // that. A couple who sets "today" is reminded next year, not this afternoon.
  let years = 1;
  let when = dateInYear(year + years, month, day);
  while (when < today && years < 200) {
    years += 1;
    when = dateInYear(year + years, month, day);
  }
  return { date: when, years };
}

export function anniversaryNotification(years: number): { title: string; body: string } {
  const title = years === 1 ? 'A year of you two' : `${years} years of you two`;
  return {
    title,
    body: 'Nothing to do. It is just worth noticing.',
  };
}
