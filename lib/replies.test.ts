import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { replyLabel, replyPush, REPLY_CHIPS } from './replies.ts';

test('chips are the four replies, and older values still have a label', () => {
  assert.deepEqual(
    REPLY_CHIPS.map((chip) => chip.label),
    ['Love this', 'Ha', 'Tell me more', 'Same'],
  );
  assert.deepEqual(
    REPLY_CHIPS.map((chip) => chip.value),
    ['love', 'ha', 'more', 'same'],
  );
  assert.equal(replyLabel('love'), 'Love this');
  assert.equal(replyLabel('Laughed'), 'Ha');
  assert.equal(replyLabel('Hug'), 'Love this');
  assert.equal(replyLabel('Missed you'), 'Same');
  assert.equal(replyLabel('Warm'), 'Love this');
  assert.equal(replyPush('Sam', 'more'), "Sam wants to hear more about tonight's answer.");
  assert.equal(replyPush('Sam', 'ha'), 'Sam: Ha');
});
