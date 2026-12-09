import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { addDays, computeStreakState } from './streak.ts';
import { freezeOfferCopy, freezesRemaining, suggestFreezeDate, FREEZE_CAP } from './streakFreeze.ts';

const TODAY = '2026-08-30';

function daysAgo(...offsets: number[]): string[] {
  return offsets.map((n) => addDays(TODAY, -n));
}

test('a freeze pauses a missed night instead of ending the run', () => {
  // Two nights missing would zero the streak. Freezing the nearer one leaves
  // the older gap for the one-night grace, and the run continues.
  const completed = daysAgo(3, 4, 5);
  const broken = computeStreakState(completed, TODAY);
  assert.equal(broken.current, 0);
  const rested = computeStreakState(completed, TODAY, daysAgo(1));
  assert.ok(rested.current >= 3);
  assert.ok(rested.restingDates.includes(daysAgo(1)[0]));
});

test('a freeze does not count as a night together', () => {
  const completed = daysAgo(1, 2, 4, 5);
  const plain = computeStreakState(completed, TODAY);
  const withFreeze = computeStreakState(completed, TODAY, daysAgo(3));
  assert.equal(withFreeze.current, plain.current);
  assert.equal(withFreeze.graceAvailable, true);
  assert.deepEqual(withFreeze.restingDates, daysAgo(3));
});

test('everyone starts with two rests, and a used one returns after the window', () => {
  assert.equal(freezesRemaining([], TODAY), FREEZE_CAP);
  assert.equal(freezesRemaining(daysAgo(1), TODAY), 1);
  assert.equal(freezesRemaining([...daysAgo(1), ...daysAgo(10)], TODAY), 0);
  assert.equal(freezesRemaining(daysAgo(40), TODAY), FREEZE_CAP);
});

test('the suggested night is one a freeze would actually save, and today is never it', () => {
  const completed = daysAgo(3, 4, 5);
  const suggestion = suggestFreezeDate(completed, [], TODAY);
  assert.ok(suggestion);
  assert.notEqual(suggestion, TODAY);
  const copy = freezeOfferCopy(2);
  assert.match(copy.title, /rest/i);
  assert.doesNotMatch(`${copy.title} ${copy.body}`, /don'?t let|failed|broke|guilt/i);
});

test('an uninterrupted run is not offered a freeze', () => {
  assert.equal(suggestFreezeDate(daysAgo(1, 2, 3), [], TODAY), null);
});
