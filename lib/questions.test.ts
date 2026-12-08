import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  FIRST_NIGHT,
  FULL_MOON_PROMPT,
  KIND_LABEL,
  PROMPTS,
  WEEKDAY_KIND,
  anniversaryPrompt,
  bonusKinds,
  bonusQuestion,
  kindForWeekday,
  kindOrder,
  promptPassesCopyRules,
  swapFrom,
  tonightQuestion,
  type QuestionKind,
} from './questions.ts';

const KINDS = Object.keys(PROMPTS) as QuestionKind[];

test('each weekday maps to one kind', () => {
  assert.equal(kindForWeekday(1), 'good_news');
  assert.equal(KIND_LABEL[WEEKDAY_KIND[1]], 'Good news');
  assert.equal(kindForWeekday(2), 'thank_you');
  assert.equal(kindForWeekday(3), 'snapshot');
  assert.equal(kindForWeekday(4), 'play');
  assert.equal(kindForWeekday(5), 'plans');
  assert.equal(kindForWeekday(6), 'remember');
  assert.equal(kindForWeekday(0), 'check_in');
});

test('a couple sees all 10 prompts of a kind before any repeat, and the order stays put', () => {
  for (const kind of KINDS) {
    const order = kindOrder('couple-a', kind);
    assert.equal(new Set(order).size, 10);
    assert.deepEqual(kindOrder('couple-a', kind), order);
    const seen = new Set<string>();
    for (let i = 0; i < 10; i += 1) {
      const prompt = tonightQuestion({ coupleId: 'couple-a', weekday: 1, occurrence: i });
      if (kind !== 'good_news') break;
      seen.add(prompt.key);
    }
    if (kind === 'good_news') assert.equal(seen.size, 10);
    assert.notDeepEqual(kindOrder('couple-a', kind), kindOrder('couple-b', kind));
  }
});

test('specials override the weekday, and a swap is a different prompt', () => {
  const first = tonightQuestion({ coupleId: 'c', weekday: 1, firstNight: true, moreOf: 'laugh' });
  assert.equal(first.key, FIRST_NIGHT.laugh.key);
  const moon = tonightQuestion({ coupleId: 'c', weekday: 3, fullMoon: true });
  assert.equal(moon.text, FULL_MOON_PROMPT.text);
  const year = tonightQuestion({ coupleId: 'c', weekday: 4, anniversaryYears: 1 });
  assert.equal(year.text, anniversaryPrompt(1).text);
  const later = tonightQuestion({ coupleId: 'c', weekday: 4, anniversaryYears: 4 });
  assert.match(later.text, /^4 years\./);
  const scheduled = tonightQuestion({ coupleId: 'c', weekday: 2, occurrence: 0 });
  const swapped = swapFrom('c', scheduled);
  assert.notEqual(swapped.key, scheduled.key);
  assert.equal(swapped.kind, scheduled.kind);
});

test('a Plus bonus comes from another kind and is not tonight’s prompt', () => {
  const tonight = tonightQuestion({ coupleId: 'couple-a', weekday: 1, occurrence: 0 });
  const others = bonusKinds('good_news');
  assert.equal(others.includes('good_news'), false);
  assert.equal(others.length, 6);
  const bonus = bonusQuestion('couple-a', 'play', 0);
  assert.equal(bonus.kind, 'play');
  assert.notEqual(bonus.key, tonight.key);
});

test('every prompt is a sentence a person wrote', () => {
  const all = [
    ...KINDS.flatMap((kind) => PROMPTS[kind]),
    FULL_MOON_PROMPT,
    ...Object.values(FIRST_NIGHT),
    anniversaryPrompt(1),
    anniversaryPrompt(3),
  ];
  for (const prompt of all) {
    assert.equal(promptPassesCopyRules(prompt.text), true, prompt.text);
  }
});
