import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  canStartPromise,
  promiseLimitCopy,
  promiseProgress,
  promiseStatusCopy,
} from './promises.ts';

const members = ['a', 'b'];

test('tick mode is kept on two ticks, photo mode on two photos, and one proof waits', () => {
  const waiting = promiseProgress({
    proofUserIds: ['a'],
    memberIds: members,
    mode: 'tick',
    timeframe: 'none',
    createdAt: '2026-12-01T00:00:00.000Z',
    today: '2026-12-02',
  });
  assert.equal(waiting, 'waiting');
  const kept = promiseProgress({
    proofUserIds: ['a', 'b'],
    memberIds: members,
    mode: 'tick',
    timeframe: 'week',
    createdAt: '2026-12-01T00:00:00.000Z',
    today: '2026-12-20',
  });
  assert.equal(kept, 'kept');
  const photos = promiseProgress({
    proofUserIds: ['a', 'b'],
    memberIds: members,
    mode: 'photo',
    timeframe: 'month',
    createdAt: '2026-12-01T00:00:00.000Z',
    today: '2026-12-03',
  });
  assert.equal(photos, 'kept');
});

test('a free couple has one active promise, Plus has no cap, and a past window is not a failure', () => {
  assert.equal(canStartPromise(0, false), true);
  assert.equal(canStartPromise(1, false), false);
  assert.equal(canStartPromise(4, true), true);
  assert.match(promiseLimitCopy(), /Lunara Plus/);
  const missed = promiseProgress({
    proofUserIds: [],
    memberIds: members,
    mode: 'tick',
    timeframe: 'week',
    createdAt: '2026-12-01T00:00:00.000Z',
    today: '2026-12-20',
  });
  assert.equal(missed, 'missed');
  const label = promiseStatusCopy(missed, 'Sam', false);
  assert.equal(label, 'Not this time');
  assert.equal(label.toLowerCase().includes('fail'), false);
});
