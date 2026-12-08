import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  COVE_THRESHOLDS,
  coveReached,
  mondayOf,
  stoneShape,
  stonesFor,
  weekDots,
} from './stones.ts';

test('a stone exists only when both answered, and the shape is stable', () => {
  const stones = stonesFor('couple', [
    { date: '2026-12-01', bothSubmitted: true, kind: 'good_news' },
    { date: '2026-12-02', bothSubmitted: false, kind: 'thank_you' },
    { date: '2026-12-03', bothSubmitted: true, kind: 'snapshot' },
  ]);
  assert.deepEqual(stones.map((stone) => stone.date), ['2026-12-01', '2026-12-03']);
  assert.equal(stoneShape('couple', '2026-12-01'), stones[0].shape);
  assert.equal(stoneShape('couple', '2026-12-01'), stoneShape('couple', '2026-12-01'));
  assert.equal(stones[0].shape >= 0 && stones[0].shape < 12, true);
});

test('specials mark the first night, every 30th, a full moon, an anniversary, and a first kept promise', () => {
  const nights = Array.from({ length: 30 }, (_, index) => {
    const day = String(index + 1).padStart(2, '0');
    return {
      date: `2026-01-${day}`,
      bothSubmitted: true,
      fullMoon: index === 4,
      anniversary: index === 9,
      firstKeptPromise: index === 2,
    };
  });
  const stones = stonesFor('couple', nights);
  assert.equal(stones[0].special, 'first');
  assert.equal(stones[2].special, 'first_promise');
  assert.equal(stones[4].special, 'full_moon');
  assert.equal(stones[9].special, 'anniversary');
  assert.equal(stones[29].special, 'thirtieth');
});

test('the cove grows at the published counts and never needs a streak', () => {
  assert.deepEqual(coveReached(0), []);
  assert.deepEqual(coveReached(1), [1]);
  assert.deepEqual(coveReached(14), [1, 3, 7, 14]);
  assert.deepEqual([...COVE_THRESHOLDS], [1, 3, 7, 14, 30, 60, 100, 365]);
  assert.equal(coveReached(2).includes(3), false);
});

test('week dots start on Monday and clear the week before', () => {
  assert.equal(mondayOf('2026-12-07'), '2026-12-07');
  assert.equal(mondayOf('2026-12-13'), '2026-12-07');
  assert.equal(mondayOf('2026-12-06'), '2026-11-30');
  const dots = weekDots(['2026-12-07', '2026-12-06', '2026-12-09'], '2026-12-09');
  assert.deepEqual(dots, [true, false, true, false, false, false, false]);
  const nextWeek = weekDots(['2026-12-07'], '2026-12-14');
  assert.deepEqual(nextWeek, [false, false, false, false, false, false, false]);
});
