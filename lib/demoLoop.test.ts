import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  DEMO_PARTNER_LINE,
  DEMO_PARTNER_REPLY,
  DEMO_REPLY_DELAY_MS,
  demoHistoryOffsets,
  scheduleDemoPartner,
} from './demoLoop.ts';

test('demo history is the previous week and today stays open until you seal', () => {
  const offsets = demoHistoryOffsets();
  assert.deepEqual(offsets, [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(offsets.includes(0), false);
  assert.equal(scheduleDemoPartner(false), true);
  assert.equal(scheduleDemoPartner(true), false);
  assert.equal(DEMO_REPLY_DELAY_MS, 20000);
  assert.equal(DEMO_PARTNER_REPLY, 'love');
  assert.equal(DEMO_PARTNER_LINE.endsWith('.'), true);
  assert.equal(DEMO_PARTNER_LINE.includes('!'), false);
});
