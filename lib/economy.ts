/**
 * Embers, Glow, the 12-slot loft, and the weekly Moon Market.
 *
 * Embers are earned. They are never sold. Glow is a meter, not a currency.
 * Nothing here is random-and-paid, and nothing here repairs a streak.
 */

import { toDateKey } from './streak.ts';

export const EMBER = {
  ritualEach: 20,
  bothBonus: 20,
  postcard: 10,
  drop: 5,
  weeklyWish: 100,
} as const;

export const DECOR_SLOTS = [
  'floor-1',
  'floor-2',
  'floor-3',
  'floor-4',
  'wall-1',
  'wall-2',
  'wall-3',
  'wall-4',
  'sill-1',
  'sill-2',
  'ceiling-1',
  'ceiling-2',
] as const;

export type DecorSlot = (typeof DECOR_SLOTS)[number];

export const FREE_DECOR_SLOTS = 8;
export const PREMIUM_DECOR_SLOTS = DECOR_SLOTS.length;

export interface MarketItem {
  id: string;
  name: string;
  slot: 'floor' | 'wall' | 'sill' | 'ceiling';
  price: number;
  /** Palette index, so the placeholder matches the sprite. */
  swatch: number;
}

export const MARKET_CATALOG: MarketItem[] = [
  { id: 'rug-dusk', name: 'Dusk rug', slot: 'floor', price: 80, swatch: 3 },
  { id: 'cushion', name: 'Round cushion', slot: 'floor', price: 40, swatch: 9 },
  { id: 'lamp-stool', name: 'Lamp stool', slot: 'floor', price: 150, swatch: 12 },
  { id: 'moon-rug', name: 'Moon rug', slot: 'floor', price: 120, swatch: 11 },
  { id: 'star-chart', name: 'Star chart', slot: 'wall', price: 80, swatch: 5 },
  { id: 'wool-hanging', name: 'Wool hanging', slot: 'wall', price: 60, swatch: 13 },
  { id: 'window-plant', name: 'Sill plant', slot: 'sill', price: 40, swatch: 10 },
  { id: 'ink-jar', name: 'Ink jar', slot: 'sill', price: 50, swatch: 1 },
  { id: 'paper-star', name: 'Paper star', slot: 'ceiling', price: 70, swatch: 6 },
  { id: 'moth-mobile', name: 'Moth mobile', slot: 'ceiling', price: 90, swatch: 8 },
  { id: 'scarf', name: 'Fox scarf', slot: 'wall', price: 120, swatch: 9 },
  { id: 'bell', name: 'Tiny bell', slot: 'sill', price: 40, swatch: 5 },
];

export function weekStart(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00`);
  const offset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - offset);
  return toDateKey(date);
}

/** Six items, stable for the week, then the stall changes. */
export function moonMarket(week: string): MarketItem[] {
  const start = weekStart(week);
  const seed = Number(start.replace(/-/g, ''));
  const items = [...MARKET_CATALOG];
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = (seed + i * 17) % (i + 1);
    const swap = items[i];
    items[i] = items[j];
    items[j] = swap;
  }
  return items.slice(0, 6);
}

export function decorSlotCount(isPremium: boolean): number {
  return isPremium ? PREMIUM_DECOR_SLOTS : FREE_DECOR_SLOTS;
}

export function slotUnlocked(slot: DecorSlot, isPremium: boolean): boolean {
  return DECOR_SLOTS.indexOf(slot) < decorSlotCount(isPremium);
}

export function canBuy(input: { balance: number; price: number; alreadyOwned: boolean }): boolean {
  if (input.alreadyOwned) return false;
  return input.balance >= input.price && input.price > 0;
}

export function applyPurchase(balance: number, price: number): number {
  return Math.max(0, balance - price);
}

/** Glow fills from shared nights. It is not spent, and it does not fall. */
export function glowMeter(sharedNights: number, bonus = 0): number {
  const nights = Math.max(0, Math.floor(sharedNights));
  const extra = Math.max(0, Math.floor(bonus));
  return Math.min(100, nights * 4 + extra);
}

export function ritualGrantKey(coupleId: string, date: string, userId: string): string {
  return `ritual:${coupleId}:${date}:${userId}`;
}

export function bothGrantKey(coupleId: string, date: string): string {
  return `both:${coupleId}:${date}`;
}

/**
 * What a submit should add. Calling it twice with the keys already recorded
 * returns nothing — the same rule as the database unique grant key.
 */
export function emberCreditsForSubmit(input: {
  coupleId: string;
  date: string;
  userId: string;
  partnerSubmitted: boolean;
  existingKeys: string[];
}): { key: string; amount: number }[] {
  const credits: { key: string; amount: number }[] = [];
  const mine = ritualGrantKey(input.coupleId, input.date, input.userId);
  if (!input.existingKeys.includes(mine)) {
    credits.push({ key: mine, amount: EMBER.ritualEach });
  }
  if (input.partnerSubmitted) {
    const both = bothGrantKey(input.coupleId, input.date);
    if (!input.existingKeys.includes(both) && !credits.some((credit) => credit.key === both)) {
      credits.push({ key: both, amount: EMBER.bothBonus });
    }
  }
  return credits;
}

export function grantEmbers(input: {
  balance: number;
  amount: number;
  alreadyGranted: boolean;
}): number {
  if (input.alreadyGranted || input.amount <= 0) return input.balance;
  return input.balance + input.amount;
}

export const FREE_DROPS_PER_WEEK = 3;

export function weeklyDropCount(
  drops: { fromUserId: string; kind: string; createdAt: string }[],
  userId: string,
  today: string,
): number {
  const week = weekStart(today);
  return drops.filter((drop) => {
    if (drop.fromUserId !== userId) return false;
    if (drop.kind !== 'photo' && drop.kind !== 'note') return false;
    const parsed = new Date(drop.createdAt);
    if (Number.isNaN(parsed.getTime())) return false;
    const day = toDateKey(parsed);
    return weekStart(day) === week;
  }).length;
}

export function canSendWeeklyDrop(input: {
  kind: 'photo' | 'note' | 'hug';
  sentThisWeek: number;
  isPremium: boolean;
}): { ok: true } | { ok: false; reason: string } {
  if (input.kind === 'hug') return { ok: true };
  if (input.isPremium) return { ok: true };
  if (input.sentThisWeek < FREE_DROPS_PER_WEEK) return { ok: true };
  return {
    ok: false,
    reason: 'Three photos or notes this week are free. More room is part of Lunara+, and it is not tied to how often you open the app.',
  };
}
