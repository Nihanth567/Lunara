import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  DEMO_STARTING_STONES,
  MARKET_ITEMS,
  earnedStones,
  grantsForNights,
  marketBalance,
  purchaseItem,
  stonesForNight,
} from './moonMarket.ts';

test('a shared night grants one stone, a full moon grants two, and a repeat does not', () => {
  assert.equal(stonesForNight(false), 1);
  assert.equal(stonesForNight(true), 2);
  const once = grantsForNights([
    { date: '2026-12-01', bothAnswered: true },
    { date: '2026-12-01', bothAnswered: true },
    { date: '2026-12-02', bothAnswered: false },
    { date: '2026-12-24', bothAnswered: true },
  ]);
  assert.deepEqual(once.map((grant) => grant.date), ['2026-12-01', '2026-12-24']);
  assert.equal(once[0].amount, 1);
  assert.equal(once[1].amount, 2);
  assert.equal(earnedStones(once), 3);
});

test('a purchase checks the balance, cannot go negative, and a second buy is free', () => {
  const short = purchaseItem({ itemId: 'dock', purchases: [], balance: 5, isPlus: true });
  assert.equal(short.ok, false);
  if (!short.ok) assert.equal(short.reason, 'short');
  assert.equal(short.balance, 5);
  assert.equal(marketBalance({ earned: 5, spent: 0 }) >= 0, true);

  const bought = purchaseItem({ itemId: 'scarf', purchases: [], balance: 3, isPlus: false });
  assert.equal(bought.ok, true);
  if (bought.ok) {
    assert.equal(bought.already, false);
    assert.equal(bought.balance, 0);
    const again = purchaseItem({
      itemId: 'scarf',
      purchases: bought.purchases,
      balance: bought.balance,
      isPlus: false,
    });
    assert.equal(again.ok && again.already, true);
    assert.equal(again.balance, 0);
  }

  const broke = purchaseItem({ itemId: 'shell', purchases: [], balance: 2, isPlus: true });
  assert.equal(broke.ok, false);
  assert.equal(broke.balance, 2);
  assert.equal(marketBalance({ earned: 2, spent: 0 }), 2);
});

test('the launch catalog stays small, priced for a first week, and the winter set is Plus', () => {
  const core = MARKET_ITEMS.filter((item) => !item.plusOnly);
  const winter = MARKET_ITEMS.filter((item) => item.seasonal === 'winter');
  assert.equal(core.length >= 12 && core.length <= 16, true);
  for (const item of MARKET_ITEMS) {
    assert.equal(item.price >= 3 && item.price <= 20, true, item.id);
    assert.equal(item.line.includes('!'), false);
    assert.equal(item.line.includes('\u2014'), false);
  }
  assert.equal(core.some((item) => item.price <= 7), true);
  assert.equal(winter.length > 0 && winter.every((item) => item.plusOnly), true);
  assert.equal(DEMO_STARTING_STONES >= 3, true);
  const demo = marketBalance({ earned: 7, spent: 3, demoBonus: DEMO_STARTING_STONES });
  assert.equal(demo, 16);
  assert.equal(marketBalance({ earned: 7, spent: 3 }), 4);
});
