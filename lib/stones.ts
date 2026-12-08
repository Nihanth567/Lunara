import type { QuestionKind } from './questions.ts';

export const STONE_SHAPES = 12;

export const COVE_THRESHOLDS = [1, 3, 7, 14, 30, 60, 100, 365] as const;

export const COVE_COPY: Record<(typeof COVE_THRESHOLDS)[number], string> = {
  1: 'Your first night together. Here\'s your first stone.',
  3: 'Three nights. The kelp has started to grow.',
  7: 'A week of nights. Someone left a lantern.',
  14: 'Two weeks. The fireflies found you.',
  30: 'Thirty nights together.',
  60: 'Sixty nights. You have a boat now.',
  100: 'One hundred nights together.',
  365: 'A year of nights.',
};

export type StoneSpecial = 'first' | 'thirtieth' | 'full_moon' | 'anniversary' | 'first_promise';

export interface Stone {
  date: string;
  shape: number;
  kind: QuestionKind | 'special';
  special: StoneSpecial | null;
  nightNumber: number;
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Same shape on both phones for a couple and a date. */
export function stoneShape(coupleId: string, date: string): number {
  return hashString(`${coupleId}${date}`) % STONE_SHAPES;
}

export interface NightRow {
  date: string;
  bothSubmitted: boolean;
  kind?: QuestionKind | 'special';
  fullMoon?: boolean;
  anniversary?: boolean;
  firstKeptPromise?: boolean;
}

export function stonesFor(coupleId: string, nights: NightRow[]): Stone[] {
  const shared = nights
    .filter((night) => night.bothSubmitted)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return shared.map((night, index) => {
    const nightNumber = index + 1;
    let special: StoneSpecial | null = null;
    if (nightNumber === 1) special = 'first';
    else if (night.anniversary) special = 'anniversary';
    else if (night.fullMoon) special = 'full_moon';
    else if (nightNumber % 30 === 0) special = 'thirtieth';
    else if (night.firstKeptPromise) special = 'first_promise';
    return {
      date: night.date,
      shape: stoneShape(coupleId, night.date),
      kind: night.kind ?? 'remember',
      special,
      nightNumber,
    };
  });
}

export function coveReached(nightsTogether: number): number[] {
  return COVE_THRESHOLDS.filter((threshold) => nightsTogether >= threshold);
}

export function newlyReached(previous: number, next: number): number | null {
  const hit = COVE_THRESHOLDS.find((threshold) => previous < threshold && next >= threshold);
  return hit ?? null;
}

function parseKey(date: string): { y: number; m: number; d: number } {
  const [y, m, d] = date.split('-').map(Number);
  return { y, m, d };
}

/** Monday of the week containing `date`, as YYYY-MM-DD. Calendar date, no clock. */
export function mondayOf(date: string): string {
  const { y, m, d } = parseKey(date);
  const utc = new Date(Date.UTC(y, m - 1, d));
  const weekday = utc.getUTCDay();
  const delta = weekday === 0 ? -6 : 1 - weekday;
  utc.setUTCDate(utc.getUTCDate() + delta);
  const mm = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(utc.getUTCDate()).padStart(2, '0');
  return `${utc.getUTCFullYear()}-${mm}-${dd}`;
}

export function addDays(date: string, days: number): string {
  const { y, m, d } = parseKey(date);
  const utc = new Date(Date.UTC(y, m - 1, d));
  utc.setUTCDate(utc.getUTCDate() + days);
  const mm = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(utc.getUTCDate()).padStart(2, '0');
  return `${utc.getUTCFullYear()}-${mm}-${dd}`;
}

/** Seven dots for the Monday-start week of `today`. Earlier weeks are empty. */
export function weekDots(sharedDates: string[], today: string): boolean[] {
  const start = mondayOf(today);
  const set = new Set(sharedDates);
  return Array.from({ length: 7 }, (_, index) => set.has(addDays(start, index)));
}

export function weekDotString(dots: boolean[]): string {
  return dots.map((on) => (on ? '1' : '0')).join('');
}
