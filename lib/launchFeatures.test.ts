import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  coupleQuestionNight,
  pendingExpiresAt,
  pendingStillValid,
  questionDateForOffset,
  soloReveal,
  type SoloAnswer,
} from './questionNight.ts';
import { isWriterDay, questionTextOk, questionWriter, tonightQuestionChoice } from './partnerQuestion.ts';
import { activeMood } from './moodWeather.ts';
import { canReadDoodle, doodleSendAllowed } from './doodleAccess.ts';

const TOKYO = 9 * 60;
const LOS_ANGELES = -8 * 60;

test('a question night starts at 05:00, and the couple follows the earlier boundary', () => {
  const morning = Date.parse('2026-12-08T04:59:00.000Z');
  assert.equal(questionDateForOffset(morning, 0), '2026-12-07');
  assert.equal(questionDateForOffset(Date.parse('2026-12-08T05:00:00.000Z'), 0), '2026-12-08');

  const instant = Date.parse('2026-12-08T20:30:00.000Z');
  assert.equal(questionDateForOffset(instant, TOKYO), '2026-12-09');
  assert.equal(questionDateForOffset(instant, LOS_ANGELES), '2026-12-08');
  assert.equal(coupleQuestionNight(instant, LOS_ANGELES, TOKYO), '2026-12-09');
  assert.equal(coupleQuestionNight(instant, LOS_ANGELES, null), '2026-12-08');
});

test('a solo answer lasts 48 hours past the boundary, then attaches and reveals', () => {
  const solo: SoloAnswer = {
    userId: 'me',
    nightDate: '2026-12-08',
    promptKey: 'thank_you.1',
    answer: 'The tea you left on the desk.',
    createdAt: Date.parse('2026-12-08T18:00:00.000Z'),
    offsetMinutes: 0,
  };
  const expiry = pendingExpiresAt('2026-12-08', 0);
  assert.equal(expiry, Date.parse('2026-12-11T05:00:00.000Z'));
  assert.equal(pendingStillValid('2026-12-08', 0, expiry - 1000), true);
  assert.equal(pendingStillValid('2026-12-08', 0, expiry), false);

  const waiting = soloReveal({ solo, nowUtcMs: expiry - 1000, partnerAnswered: false });
  assert.deepEqual(waiting, { attached: true, reveal: false, expired: false });
  const open = soloReveal({ solo, nowUtcMs: expiry - 1000, partnerAnswered: true });
  assert.equal(open.reveal, true);
  const gone = soloReveal({ solo, nowUtcMs: expiry, partnerAnswered: true });
  assert.deepEqual(gone, { attached: false, reveal: false, expired: true });
});

test('the Sunday writer alternates, and a missing question falls back after evening', () => {
  assert.equal(isWriterDay('2026-12-06', 0), true);
  assert.equal(isWriterDay('2026-12-07', 0), false);
  const members = ['b', 'a'];
  const first = questionWriter('2026-01-05', members);
  const next = questionWriter('2026-01-12', members);
  assert.equal(first, 'a');
  assert.notEqual(next, first);

  const prompt = tonightQuestionChoice({
    nightDate: '2026-12-06',
    weekday: 0,
    hour: 10,
    writerId: 'a',
    meId: 'a',
    custom: null,
    bank: 'How was this week for you, in one word? And one line on why.',
  });
  assert.equal(prompt.promptToWrite, true);
  assert.equal(prompt.askedBy, null);

  const fallback = tonightQuestionChoice({
    nightDate: '2026-12-06',
    weekday: 0,
    hour: 18,
    writerId: 'a',
    meId: 'a',
    custom: null,
    bank: 'Bank question.',
  });
  assert.equal(fallback.text, 'Bank question.');
  assert.equal(fallback.promptToWrite, false);

  const written = tonightQuestionChoice({
    nightDate: '2026-12-06',
    weekday: 0,
    hour: 20,
    writerId: 'a',
    meId: 'b',
    custom: { text: 'What should we cook this week?', authorName: 'Maya' },
    bank: 'Bank question.',
  });
  assert.equal(written.text, 'What should we cook this week?');
  assert.equal(written.askedBy, 'Maya');
  assert.equal(questionTextOk('What should we cook this week?'), true);
  assert.equal(questionTextOk('this mentions suicide'), false);
});

test('mood lasts for the question night only', () => {
  assert.equal(activeMood({ mood: 'rain', night: '2026-12-08', note: 'Quiet day.' }, '2026-12-08')?.mood, 'rain');
  assert.equal(activeMood({ mood: 'rain', night: '2026-12-08', note: '' }, '2026-12-09'), null);
  assert.equal(activeMood(null, '2026-12-08'), null);
});

test('a doodle is readable only by the couple, and the rate limit stays quiet', () => {
  assert.equal(canReadDoodle('me', ['me', 'them']), true);
  assert.equal(canReadDoodle('stranger', ['me', 'them']), false);
  const now = 1_000_000;
  const sends = Array.from({ length: 29 }, (_, index) => now - index * 1000);
  assert.equal(doodleSendAllowed(sends, now), true);
  assert.equal(doodleSendAllowed([...sends, now - 500], now), false);
  assert.equal(doodleSendAllowed([now - 2 * 60 * 60 * 1000], now), true);
});
