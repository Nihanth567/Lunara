import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { isFullMoon, moonPhaseFraction, nextFullMoon } from './moonPhase.ts';

test('phase fraction stays inside a cycle', () => {
  for (const iso of ['2000-01-06T18:14:00.000Z', '2026-06-01T00:00:00.000Z', '2027-01-22T12:00:00.000Z']) {
    const fraction = moonPhaseFraction(new Date(iso));
    assert.equal(fraction >= 0 && fraction < 1, true);
  }
  assert.ok(moonPhaseFraction(new Date('2000-01-06T18:14:00.000Z')) < 0.01);
});

test('published full moons fall within a day', () => {
  for (const iso of ['2026-12-24T00:00:00.000Z', '2027-01-22T00:00:00.000Z']) {
    assert.equal(isFullMoon(new Date(iso), 1), true, iso);
  }
  const next = nextFullMoon(new Date('2026-12-01T00:00:00.000Z'));
  const delta = Math.abs(next.getTime() - Date.parse('2026-12-24T00:00:00.000Z'));
  assert.equal(delta <= 2 * 86_400_000, true);
});
