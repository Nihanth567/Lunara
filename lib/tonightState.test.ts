import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { tonightState } from './tonightState.ts';

test('Tonight names each state, including an unpaired couple and a quiet morning', () => {
  assert.equal(tonightState({ paired: false, mySubmitted: false, partnerSubmitted: false, opened: false }).id, 'unpaired');
  assert.equal(tonightState({ paired: true, mySubmitted: false, partnerSubmitted: false, opened: false }).id, 'neither');
  assert.equal(
    tonightState({ paired: true, mySubmitted: false, partnerSubmitted: false, opened: false, quietMorning: true }).id,
    'quiet_morning',
  );
  const sealed = tonightState({ paired: true, mySubmitted: true, partnerSubmitted: false, opened: false });
  assert.equal(sealed.id, 'sealed');
  assert.equal(sealed.primary, null);
  assert.match(sealed.status('Sam'), /sealed/);
  const theirs = tonightState({ paired: true, mySubmitted: false, partnerSubmitted: true, opened: false });
  assert.equal(theirs.id, 'partner_first');
  assert.equal(theirs.primary, 'Answer');
  const ready = tonightState({ paired: true, mySubmitted: true, partnerSubmitted: true, opened: false });
  assert.equal(ready.id, 'ready');
  assert.equal(ready.primary, 'Open tonight');
  const opened = tonightState({ paired: true, mySubmitted: true, partnerSubmitted: true, opened: true });
  assert.equal(opened.id, 'opened');
  assert.equal(opened.secondary, 'See this night');
  const quiet = tonightState({ paired: true, mySubmitted: false, partnerSubmitted: false, opened: false, quietMorning: true });
  assert.equal(quiet.status('Sam').includes('last night'), false);
  assert.equal(quiet.primary, 'Answer');
});
