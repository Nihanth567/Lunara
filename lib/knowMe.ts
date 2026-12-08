/**
 * "How well do you know me?" — a playful round, not an assessment.
 *
 * Each person answers for themselves and guesses for the other. Neither sees
 * the other's answers until both have finished the round. The score line never
 * scolds. The question count is part of the RLS check in the migration
 * (`count(*) >= KNOW_ME_QUESTIONS.length * 2`); change them together.
 */

export interface KnowOption {
  id: string;
  label: string;
}

export interface KnowQuestion {
  id: string;
  /** Asked about yourself. */
  self: string;
  /** Asked as a guess about your partner. */
  guess: string;
  options: KnowOption[];
}

export const KNOW_ME_QUESTIONS: KnowQuestion[] = [
  {
    id: 'morning',
    self: 'How do you actually start a morning?',
    guess: 'How do they actually start a morning?',
    options: [
      { id: 'alarm', label: 'The alarm, on the first ring' },
      { id: 'snooze', label: 'Snooze, then snooze again' },
      { id: 'voice', label: 'Someone saying my name' },
      { id: 'already', label: 'Already up, somehow' },
    ],
  },
  {
    id: 'snack',
    self: 'The snack you reach for without thinking?',
    guess: 'The snack they reach for without thinking?',
    options: [
      { id: 'sweet', label: 'Something sweet' },
      { id: 'salty', label: 'Something salty' },
      { id: 'fruit', label: 'Fruit, if it is there' },
      { id: 'theirs', label: 'Whatever they were eating' },
    ],
  },
  {
    id: 'sunday',
    self: 'A perfect empty Sunday looks like…',
    guess: 'A perfect empty Sunday, for them, looks like…',
    options: [
      { id: 'out', label: 'Out of the house' },
      { id: 'sofa', label: 'The sofa, and nowhere else' },
      { id: 'cook', label: 'Cooking something slow' },
      { id: 'walk', label: 'A long walk with no plan' },
    ],
  },
  {
    id: 'quiet',
    self: 'When you go quiet in a chat, you are usually…',
    guess: 'When they go quiet in a chat, they are usually…',
    options: [
      { id: 'thinking', label: 'Thinking of the right words' },
      { id: 'busy', label: 'In the middle of something' },
      { id: 'fine', label: 'Fine, and just quiet' },
      { id: 'waiting', label: 'Waiting to hear more' },
    ],
  },
  {
    id: 'song',
    self: 'A song that feels like you is closest to…',
    guess: 'A song that feels like them is closest to…',
    options: [
      { id: 'soft', label: 'Soft and a little sad' },
      { id: 'loud', label: 'Loud enough to dance' },
      { id: 'old', label: 'Something older than us' },
      { id: 'theirs', label: 'Whatever is already playing' },
    ],
  },
];

export type KnowRole = 'self' | 'guess';

export interface KnowAnswer {
  userId: string;
  roundId: string;
  questionId: string;
  role: KnowRole;
  choiceId: string;
}

/** Monday of the week containing `dateKey`, so a round lasts a week. */
export function roundIdFor(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00`);
  const mondayOffset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - mondayOffset);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `know-${year}-${month}-${day}`;
}

export function answersPerRound(): number {
  return KNOW_ME_QUESTIONS.length * 2;
}

export function roundComplete(
  answers: KnowAnswer[],
  userId: string,
  roundId: string,
): boolean {
  return KNOW_ME_QUESTIONS.every((question) =>
    (['self', 'guess'] as const).every((role) =>
      answers.some(
        (answer) =>
          answer.userId === userId &&
          answer.roundId === roundId &&
          answer.questionId === question.id &&
          answer.role === role &&
          answer.choiceId.length > 0,
      ),
    ),
  );
}

/** Partner answers stay hidden until both people have finished the round. */
export function revealOpen(myComplete: boolean, theirComplete: boolean): boolean {
  return myComplete && theirComplete;
}

export function visibleAnswers(
  answers: KnowAnswer[],
  me: string,
  partner: string,
  roundId: string,
): KnowAnswer[] {
  const mine = answers.filter((answer) => answer.userId === me && answer.roundId === roundId);
  const open = revealOpen(
    roundComplete(answers, me, roundId),
    roundComplete(answers, partner, roundId),
  );
  if (!open) return mine;
  return answers.filter(
    (answer) => answer.roundId === roundId && (answer.userId === me || answer.userId === partner),
  );
}

/** How many of your guesses match what they said about themselves. */
export function matchedGuesses(
  answers: KnowAnswer[],
  me: string,
  partner: string,
  roundId: string,
): { matched: number; total: number } {
  const total = KNOW_ME_QUESTIONS.length;
  if (!revealOpen(roundComplete(answers, me, roundId), roundComplete(answers, partner, roundId))) {
    return { matched: 0, total };
  }
  let matched = 0;
  for (const question of KNOW_ME_QUESTIONS) {
    const guess = answers.find(
      (answer) =>
        answer.userId === me &&
        answer.roundId === roundId &&
        answer.questionId === question.id &&
        answer.role === 'guess',
    );
    const theirs = answers.find(
      (answer) =>
        answer.userId === partner &&
        answer.roundId === roundId &&
        answer.questionId === question.id &&
        answer.role === 'self',
    );
    if (guess && theirs && guess.choiceId === theirs.choiceId) matched += 1;
  }
  return { matched, total };
}

export function scoreLine(matched: number, total: number): string {
  if (total <= 0) return 'Answer together, then see what you each guessed.';
  if (matched >= total) return 'You really have been paying attention.';
  if (matched * 2 >= total) return 'You know the shape of each other. The rest is the fun part.';
  return 'Still learning each other — that’s a nice place to be.';
}
