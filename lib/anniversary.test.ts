import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { anniversaryNotification, nextAnniversary, parseTogetherSince } from './anniversary.ts';
import { holdCompleted, HOLD_TO_SEND_MS } from './hug.ts';

test('together-since rejects the future and anything that is not a day', () => {
  assert.equal(parseTogetherSince('2020-06-01', '2026-12-05'), '2020-06-01');
  assert.equal(parseTogetherSince('2026-12-06', '2026-12-05'), null);
  assert.equal(parseTogetherSince('2025-02-29', '2026-12-05'), null);
  assert.equal(parseTogetherSince('June 1', '2026-12-05'), null);
});

test('the next anniversary is at least a year out, including leap day', () => {
  assert.deepEqual(nextAnniversary('2026-12-05', '2026-12-05'), { date: '2027-12-05', years: 1 });
  assert.deepEqual(nextAnniversary('2024-06-01', '2026-06-01'), { date: '2026-06-01', years: 2 });
  const leap = nextAnniversary('2020-02-29', '2026-03-01');
  assert.equal(leap?.date, '2027-02-28');
  assert.equal(leap?.years, 7);
  const copy = anniversaryNotification(leap?.years ?? 1);
  assert.match(copy.body, /worth noticing/);
  assert.doesNotMatch(`${copy.title} ${copy.body}`, /subscribe|upgrade|don'?t miss/i);
});

test('a hug sends only once the hold has lasted', () => {
  assert.equal(holdCompleted(HOLD_TO_SEND_MS - 1), false);
  assert.equal(holdCompleted(HOLD_TO_SEND_MS), true);
  assert.ok(HOLD_TO_SEND_MS >= 500 && HOLD_TO_SEND_MS <= 1200);
});
