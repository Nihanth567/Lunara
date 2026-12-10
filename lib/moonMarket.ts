import { isFullMoon } from './moonPhase.ts';

/**
 * The Moon Market purse.
 *
 * A couple earns stones only when both have answered a night. A full moon
 * pays two. Spending is one row per item. A second grant for the same night,
 * or a second buy of the same item, changes nothing.
 */

export const DEMO_STARTING_STONES = 12;

export type MarketGroup = 'otters' | 'cove' | 'sky';

export interface MarketItem {
  id: string;
  group: MarketGroup;
  name: string;
  line: string;
  /** Fits the sentence "{name} placed {placed} in the cove." */
  placed: string;
  price: number;
  /** Later, an illustrator file replaces the Skia glyph. */
  assetKey: string;
  plusOnly?: boolean;
  seasonal?: 'winter';
}

export const MARKET_GROUPS: { id: MarketGroup; label: string }[] = [
  { id: 'otters', label: 'For the otters' },
  { id: 'cove', label: 'For the cove' },
  { id: 'sky', label: 'Sky' },
];

export const SEASONAL_NOTE = 'This set comes back every winter.';

export const MARKET_ITEMS: MarketItem[] = [
  { id: 'scarf', group: 'otters', name: 'Scarf', line: 'A soft loop for cold nights.', placed: 'a scarf', price: 3, assetKey: 'market/scarf' },
  { id: 'flower-crown', group: 'otters', name: 'Flower crown', line: 'Three small blooms, worn a little crooked.', placed: 'a flower crown', price: 6, assetKey: 'market/flower-crown' },
  { id: 'tiny-lantern', group: 'otters', name: 'Tiny lantern', line: 'A light they can carry between them.', placed: 'a tiny lantern', price: 8, assetKey: 'market/tiny-lantern' },
  { id: 'moon-ribbon', group: 'otters', name: 'Moon ribbon', line: 'A pale ribbon on the nearer one.', placed: 'a moon ribbon', price: 7, assetKey: 'market/moon-ribbon' },
  { id: 'shell', group: 'cove', name: 'Shell', line: 'A spiral from a beach you remember.', placed: 'a shell', price: 3, assetKey: 'market/shell' },
  { id: 'pebbles', group: 'cove', name: 'Pebbles', line: 'A small pile, kept because it mattered.', placed: 'a pile of pebbles', price: 4, assetKey: 'market/pebbles' },
  { id: 'shore-lantern', group: 'cove', name: 'Shore lantern', line: 'One lamp on the rock, left for both of you.', placed: 'a shore lantern', price: 5, assetKey: 'market/shore-lantern' },
  { id: 'kelp', group: 'cove', name: 'Kelp', line: 'A green ribbon the water keeps.', placed: 'a strand of kelp', price: 6, assetKey: 'market/kelp' },
  { id: 'fireflies', group: 'cove', name: 'Fireflies', line: 'A few lights, only after dark.', placed: 'fireflies', price: 10, assetKey: 'market/fireflies' },
  { id: 'window', group: 'cove', name: 'Warm window', line: 'A small square of light on the far shore.', placed: 'a warm window', price: 12, assetKey: 'market/window' },
  { id: 'dock', group: 'cove', name: 'Little dock', line: 'Somewhere to tie up, whenever you arrive.', placed: 'a little dock', price: 14, assetKey: 'market/dock' },
  { id: 'shooting-star', group: 'sky', name: 'Shooting star', line: 'One quick light, shared.', placed: 'a shooting star', price: 8, assetKey: 'market/shooting-star' },
  { id: 'aurora', group: 'sky', name: 'Aurora', line: 'A slow curtain over the water.', placed: 'an aurora', price: 16, assetKey: 'market/aurora' },
  { id: 'first-constellation', group: 'sky', name: 'First constellation', line: 'The shape of your first night together.', placed: 'your first constellation', price: 20, assetKey: 'market/first-constellation' },
  { id: 'winter-scarf', group: 'otters', name: 'Frost scarf', line: 'The winter scarf, back until spring.', placed: 'a frost scarf', price: 5, assetKey: 'market/winter-scarf', plusOnly: true, seasonal: 'winter' },
  { id: 'snow-light', group: 'cove', name: 'Snow light', line: 'A pale lamp that returns with the cold.', placed: 'a snow light', price: 8, assetKey: 'market/snow-light', plusOnly: true, seasonal: 'winter' },
  { id: 'winter-sky', group: 'sky', name: 'Winter sky', line: 'A quiet band of light, every winter.', placed: 'the winter sky', price: 12, assetKey: 'market/winter-sky', plusOnly: true, seasonal: 'winter' },
];

export function marketItem(id: string): MarketItem | null {
  return MARKET_ITEMS.find((item) => item.id === id) ?? null;
}

export function stonesForNight(fullMoon: boolean): number {
  return fullMoon ? 2 : 1;
}

export interface SharedNight {
  date: string;
  bothAnswered: boolean;
}

export interface StoneGrant {
  date: string;
  amount: number;
}

/** One grant per date. A one-sided night adds nothing. A repeat adds nothing. */
export function grantsForNights(nights: SharedNight[]): StoneGrant[] {
  const byDate = new Map<string, StoneGrant>();
  for (const night of nights) {
    if (!night.bothAnswered || byDate.has(night.date)) continue;
    const full = isFullMoon(new Date(`${night.date}T12:00:00.000Z`));
    byDate.set(night.date, { date: night.date, amount: stonesForNight(full) });
  }
  return [...byDate.values()];
}

export function earnedStones(grants: StoneGrant[]): number {
  return grants.reduce((sum, grant) => sum + grant.amount, 0);
}

export interface MarketPurchase {
  itemId: string;
  price: number;
}

export function spentStones(purchases: MarketPurchase[]): number {
  return purchases.reduce((sum, purchase) => sum + purchase.price, 0);
}

/** Demo adds a one-time purse so review can try a purchase. Real couples do not. */
export function marketBalance(input: { earned: number; spent: number; demoBonus?: number }): number {
  return input.earned + (input.demoBonus ?? 0) - input.spent;
}

export type PurchaseResult =
  | { ok: true; already: boolean; balance: number; purchases: MarketPurchase[] }
  | { ok: false; reason: 'unknown' | 'short' | 'plus'; balance: number; purchases: MarketPurchase[] };

export function purchaseItem(input: {
  itemId: string;
  purchases: MarketPurchase[];
  balance: number;
  isPlus: boolean;
}): PurchaseResult {
  const item = marketItem(input.itemId);
  if (!item) return { ok: false, reason: 'unknown', balance: input.balance, purchases: input.purchases };
  if (input.purchases.some((purchase) => purchase.itemId === item.id)) {
    return { ok: true, already: true, balance: input.balance, purchases: input.purchases };
  }
  if (item.plusOnly && !input.isPlus) {
    return { ok: false, reason: 'plus', balance: input.balance, purchases: input.purchases };
  }
  if (input.balance < item.price) {
    return { ok: false, reason: 'short', balance: input.balance, purchases: input.purchases };
  }
  const purchases = [...input.purchases, { itemId: item.id, price: item.price }];
  return {
    ok: true,
    already: false,
    balance: input.balance - item.price,
    purchases,
  };
}

export function placementLine(name: string, itemId: string): string | null {
  const item = marketItem(itemId);
  if (!item) return null;
  return `${name} placed ${item.placed} in the cove.`;
}
