import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { foxStage, nextFoxStage, napLine, FOX_STAGES } from './foxStage.ts';
import { lanternsLit, nightWalkReady, postcardReady, postcardLine } from './loft.ts';
import {
  canBuy,
  canSendWeeklyDrop,
  decorSlotCount,
  glowMeter,
  grantEmbers,
  moonMarket,
  weekStart,
  FREE_DROPS_PER_WEEK,
  EMBER,
} from './economy.ts';
import { canCoverNewPartner, cooldownUntil, premiumAfterUnpair, PREMIUM_COOLDOWN_DAYS } from './coupleEntitlement.ts';
import { maySendToModel } from './aiConsent.ts';
import { PIXEL_HEX, PIXEL } from './pixelPalette.ts';
import { paintFox, paintProp } from './pixelSprites.ts';
import { ART } from './artManifest.ts';

const night = {
  grateful: 'the soup',
  cute: 'your sock',
  grow: 'earlier bedtime',
  partnerGrateful: 'the soup too',
  partnerCute: '',
  partnerGrow: 'same',
  submitted: true,
  partnerSubmitted: true,
};

test('fox stages follow cumulative nights and never step backwards', () => {
  assert.equal(foxStage(0).id, 'egg');
  assert.equal(foxStage(1).id, 'kit');
  assert.equal(foxStage(7).id, 'kit');
  assert.equal(foxStage(8).id, 'cub');
  assert.equal(foxStage(24).id, 'young');
  assert.equal(foxStage(50).id, 'moon');
  assert.equal(foxStage(100).id, 'elder');
  assert.equal(foxStage(400).id, 'elder');
  assert.equal(nextFoxStage(100), null);
  assert.equal(nextFoxStage(0)?.id, 'kit');
  assert.equal(FOX_STAGES[0].nights, 0);
  assert.doesNotMatch(napLine(), /sad|missed you|guilt|fail|don'?t let/i);
});

test('lanterns need both answers, and the walk waits for the reveal', () => {
  assert.deepEqual(lanternsLit(night), ['grateful', 'grow']);
  assert.deepEqual(lanternsLit({ ...night, partnerSubmitted: false }), []);
  assert.equal(nightWalkReady({ bothSubmitted: true, revealed: false }), false);
  assert.equal(nightWalkReady({ bothSubmitted: true, revealed: true }), true);
  assert.equal(postcardReady({ finishedOn: '2026-12-05', today: '2026-12-06', openedOn: null }), true);
  assert.equal(postcardReady({ finishedOn: '2026-12-06', today: '2026-12-06', openedOn: null }), false);
  assert.equal(postcardReady({ finishedOn: '2026-12-05', today: '2026-12-06', openedOn: '2026-12-05' }), false);
  assert.match(postcardLine(1), /fox/i);
});

test('embers are earned, glow does not fall, and the market is six items', () => {
  assert.equal(grantEmbers({ balance: 10, amount: EMBER.ritualEach, alreadyGranted: false }), 30);
  assert.equal(grantEmbers({ balance: 10, amount: 20, alreadyGranted: true }), 10);
  assert.equal(glowMeter(0), 0);
  assert.equal(glowMeter(10), 40);
  assert.equal(glowMeter(80), 100);
  assert.equal(glowMeter(3) >= glowMeter(1), true);
  const stall = moonMarket('2026-12-07');
  assert.equal(stall.length, 6);
  assert.equal(weekStart('2026-12-09'), '2026-12-07');
  assert.notEqual(weekStart('2026-12-06'), weekStart('2026-12-07'));
  assert.deepEqual(moonMarket('2026-12-07'), moonMarket('2026-12-09'));
  assert.equal(canBuy({ balance: 80, price: 80, alreadyOwned: false }), true);
  assert.equal(canBuy({ balance: 79, price: 80, alreadyOwned: false }), false);
  assert.equal(canBuy({ balance: 200, price: 80, alreadyOwned: true }), false);
  assert.equal(decorSlotCount(false), 8);
  assert.equal(decorSlotCount(true), 12);
});

test('free drops are three a calendar week, hugs are free, premium is unlimited', () => {
  assert.equal(FREE_DROPS_PER_WEEK, 3);
  assert.equal(canSendWeeklyDrop({ kind: 'photo', sentThisWeek: 3, isPremium: false }).ok, false);
  assert.equal(canSendWeeklyDrop({ kind: 'note', sentThisWeek: 2, isPremium: false }).ok, true);
  assert.equal(canSendWeeklyDrop({ kind: 'photo', sentThisWeek: 9, isPremium: true }).ok, true);
  assert.equal(canSendWeeklyDrop({ kind: 'hug', sentThisWeek: 9, isPremium: false }).ok, true);
  const blocked = canSendWeeklyDrop({ kind: 'photo', sentThisWeek: 3, isPremium: false });
  if (!blocked.ok) assert.doesNotMatch(blocked.reason, /check in|streak/i);
});

test('unpair keeps the purchaser’s plan and drops the covered partner, with a 7-day cooldown', () => {
  assert.equal(premiumAfterUnpair({ paidForThePlan: true }), true);
  assert.equal(premiumAfterUnpair({ paidForThePlan: false }), false);
  assert.equal(PREMIUM_COOLDOWN_DAYS, 7);
  const until = cooldownUntil('2026-12-01T00:00:00.000Z');
  assert.equal(canCoverNewPartner(until, '2026-12-07T00:00:00.000Z'), false);
  assert.equal(canCoverNewPartner(until, '2026-12-08T00:00:00.000Z'), true);
  assert.equal(canCoverNewPartner(null, '2026-12-01T00:00:00.000Z'), true);
});

test('partner writing is not sent to a model without an explicit yes', () => {
  assert.equal(maySendToModel(false), false);
  assert.equal(maySendToModel(true), true);
});

test('placeholder sprites stay on the 16-colour grid', () => {
  assert.equal(PIXEL_HEX.length, 16);
  const fox = paintFox('kit', 'idle');
  assert.equal(fox.length, 32);
  assert.equal(fox[0].length, 32);
  const used = new Set(fox.flat());
  for (const index of used) assert.ok(index >= 0 && index < 16);
  const lantern = paintProp('lantern');
  assert.equal(lantern.length, 16);
  assert.ok(ART.fox('egg', 'idle'));
  assert.equal(ART.prop('moth')?.length, 16);
  assert.equal(PIXEL.ink, 1);
});
