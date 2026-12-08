import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { bothGrantKey, emberCreditsForSubmit, EMBER, ritualGrantKey } from './economy.ts';
import {
  canStartPromise,
  promiseCopy,
  promiseGrantKey,
  promiseNudgeCopy,
  promiseProgress,
  FREE_ACTIVE_PROMISES,
} from './promises.ts';

test('a submit credits the author once, and the pair once both are in', () => {
  const first = emberCreditsForSubmit({
    coupleId: 'c',
    date: '2026-12-08',
    userId: 'a',
    partnerSubmitted: false,
    existingKeys: [],
  });
  assert.deepEqual(first, [{ key: ritualGrantKey('c', '2026-12-08', 'a'), amount: EMBER.ritualEach }]);

  const again = emberCreditsForSubmit({
    coupleId: 'c',
    date: '2026-12-08',
    userId: 'a',
    partnerSubmitted: true,
    existingKeys: first.map((credit) => credit.key),
  });
  assert.deepEqual(again, [{ key: bothGrantKey('c', '2026-12-08'), amount: EMBER.bothBonus }]);

  const third = emberCreditsForSubmit({
    coupleId: 'c',
    date: '2026-12-08',
    userId: 'a',
    partnerSubmitted: true,
    existingKeys: [...first.map((credit) => credit.key), bothGrantKey('c', '2026-12-08')],
  });
  assert.deepEqual(third, []);
});

test('one active promise is free, more needs premium, and a miss is not a loss', () => {
  assert.equal(FREE_ACTIVE_PROMISES, 1);
  assert.equal(canStartPromise(0, false), true);
  assert.equal(canStartPromise(1, false), false);
  assert.equal(canStartPromise(4, true), true);
  assert.equal(promiseProgress([], ['a', 'b']), 'open');
  assert.equal(promiseProgress(['a'], ['a', 'b']), 'waiting');
  assert.equal(promiseProgress(['a', 'b'], ['a', 'b']), 'kept');
  assert.equal(promiseProgress(['a', 'a'], ['a', 'b']), 'waiting');
  assert.doesNotMatch(promiseCopy('waiting'), /sad|hungry|sick|failed|broke|guilt/i);
  assert.doesNotMatch(promiseNudgeCopy(), /sad|hungry|waiting on you to not|streak/i);
  assert.equal(promiseGrantKey('p1'), 'promise:p1');
});
