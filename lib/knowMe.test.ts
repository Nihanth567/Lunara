import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  KNOW_ME_QUESTIONS,
  matchedGuesses,
  revealOpen,
  roundComplete,
  roundIdFor,
  scoreLine,
  visibleAnswers,
  type KnowAnswer,
  answersPerRound,
} from './knowMe.ts';

const ROUND = roundIdFor('2026-12-05');

function fill(userId: string, guessOffset = 0): KnowAnswer[] {
  const answers: KnowAnswer[] = [];
  KNOW_ME_QUESTIONS.forEach((question, index) => {
    answers.push({
      userId,
      roundId: ROUND,
      questionId: question.id,
      role: 'self',
      choiceId: question.options[0].id,
    });
    answers.push({
      userId,
      roundId: ROUND,
      questionId: question.id,
      role: 'guess',
      choiceId: question.options[guessOffset % question.options.length].id,
    });
  });
  return answers;
}

test('a round id is stable for a week and the answer count matches the seal', () => {
  assert.equal(roundIdFor('2026-12-05'), roundIdFor('2026-12-06'));
  assert.notEqual(roundIdFor('2026-12-05'), roundIdFor('2026-12-14'));
  assert.equal(answersPerRound(), 10);
});

test('partner answers stay hidden until both rounds are complete', () => {
  const mine = fill('me');
  const partial = mine.slice(0, 4);
  assert.equal(roundComplete(partial, 'me', ROUND), false);
  assert.equal(revealOpen(false, true), false);
  const hidden = visibleAnswers([...partial, ...fill('them')], 'me', 'them', ROUND);
  assert.equal(hidden.some((answer) => answer.userId === 'them'), false);

  const both = [...mine, ...fill('them', 0)];
  assert.equal(revealOpen(roundComplete(both, 'me', ROUND), roundComplete(both, 'them', ROUND)), true);
  const open = visibleAnswers(both, 'me', 'them', ROUND);
  assert.equal(open.some((answer) => answer.userId === 'them'), true);
  const score = matchedGuesses(both, 'me', 'them', ROUND);
  assert.equal(score.matched, score.total);
  assert.match(scoreLine(score.matched, score.total), /paying attention/);
  assert.match(scoreLine(0, 5), /nice place/);
  assert.doesNotMatch(scoreLine(0, 5), /fail|wrong|bad/i);
});
