/**
 * The nightly question bank. Written by a person. Derived from the date and
 * the couple, then stored as `prompt_key` so a night keeps the wording it had.
 */

export type QuestionKind =
  | 'good_news'
  | 'thank_you'
  | 'snapshot'
  | 'play'
  | 'plans'
  | 'remember'
  | 'check_in';

export interface Prompt {
  key: string;
  kind: QuestionKind | 'special';
  text: string;
}

export const KIND_LABEL: Record<QuestionKind, string> = {
  good_news: 'Good news',
  thank_you: 'Thank you',
  snapshot: 'Snapshot',
  play: 'Play',
  plans: 'Plans',
  remember: 'Remember',
  check_in: 'Check-in',
};

/** JS weekday: 0 Sunday … 6 Saturday. */
export const WEEKDAY_KIND: Record<number, QuestionKind> = {
  0: 'check_in',
  1: 'good_news',
  2: 'thank_you',
  3: 'snapshot',
  4: 'play',
  5: 'plans',
  6: 'remember',
};

const POOLS: Record<QuestionKind, string[]> = {
  good_news: [
    'What went right today, even a little?',
    "What's one thing from today you want me to know about?",
    'What made you proud of yourself this week?',
    'What was the best five minutes of your day?',
    "What's something you're looking forward to?",
    'Who made your day better today, besides me?',
    "What did you finally get done that you'd been putting off?",
    "What's a small win you haven't told anyone yet?",
    'What made you laugh today?',
    "What's the best thing you ate today?",
  ],
  thank_you: [
    'What did I do recently that you never thanked me for?',
    "What's something I do that makes your life easier?",
    'When did I make you feel looked after this week?',
    "What's a habit of mine you'd miss if it stopped?",
    'What did I say lately that stayed with you?',
    "What's one thing I did today that nobody else noticed?",
    "What's something about me you'd brag about to a friend?",
    'When did you last think, "I\'m lucky"?',
    "What's a way I've grown that you've noticed?",
    'What do I do that makes a bad day a bit better?',
  ],
  snapshot: [
    'Show me where you are right now.',
    "Send me the view from where you're sitting.",
    'Show me something that reminded you of me today.',
    "What's on your plate tonight?",
    'Show me the last thing that made you smile.',
    'Take a photo of your favorite thing in this room.',
    'Show me your sky right now.',
    'Something small and beautiful you saw today.',
    "What's on your bedside table?",
    "Show me what you're wearing. Honestly.",
  ],
  play: [
    'Lazy Sunday in bed or a surprise road trip with me?',
    'What would our band be called?',
    'If we opened a tiny shop together, what would it sell?',
    'What\'s the most "us" thing we\'ve ever done?',
    'Which movie couple are we, honestly?',
    'What would you order for me at a restaurant without asking?',
    "What's a song that feels like us right now?",
    'If our cove had one house rule, what would it be?',
    "What's something weirdly attractive about me?",
    'Describe our perfect day in exactly five words.',
  ],
  plans: [
    "What's one thing we should do this weekend?",
    'Where should we go that neither of us has been?',
    "What's something new you'd like to try together this month?",
    'What should we cook together next?',
    'Is there a show we should start together?',
    "What's a small tradition we should start?",
    'What do you want our next date to feel like?',
    "Where's our next trip, if money didn't matter? And if it did?",
    "What's a walk, a café or a view we should go back to?",
    "What's one thing you'd like more of from us this week?",
  ],
  remember: [
    "What's a moment with me you'd happily live again?",
    'What did you think the first time you saw me?',
    "What's a trip of ours you still think about?",
    "What's the funniest thing that's happened to us?",
    "What's something small from early on that you still remember?",
    'When did you first know this was something real?',
    "What's a photo of us you love, and why?",
    "What's a meal we had that you still think about?",
    "What's an inside joke of ours, and where did it start?",
    "What's a hard thing we got through together?",
  ],
  check_in: [
    'How was this week for you, in one word? And one line on why.',
    'What would make next week a little easier for you?',
    'Was there a moment this week you felt close to me?',
    "Is there anything you'd like us to talk about soon?",
    'What do you need more of next week: rest, fun, or us?',
    'What was the best part of our week?',
    "What's something I could do this week that would mean a lot?",
    "How full is your tank right now, honestly?",
    "What's one thing you'd like to leave behind with this week?",
    'What are you looking forward to next week?',
  ],
};

export const PROMPTS: Record<QuestionKind, Prompt[]> = {
  good_news: [],
  thank_you: [],
  snapshot: [],
  play: [],
  plans: [],
  remember: [],
  check_in: [],
};

for (const kind of Object.keys(POOLS) as QuestionKind[]) {
  PROMPTS[kind] = POOLS[kind].map((text, index) => ({
    key: `${kind}.${index + 1}`,
    kind,
    text,
  }));
}

export const FULL_MOON_PROMPT: Prompt = {
  key: 'special.full_moon',
  kind: 'special',
  text: "Full moon tonight. What's something you're wishing for, for us?",
};

export type MoreOf = 'busy' | 'distance' | 'little' | 'laugh' | 'real' | 'forward';

export const FIRST_NIGHT: Record<MoreOf | 'none', Prompt> = {
  busy: {
    key: 'first.busy',
    kind: 'special',
    text: "What's one small thing I do that makes your day better?",
  },
  distance: {
    key: 'first.distance',
    kind: 'special',
    text: "What's the first thing we're doing next time we're together?",
  },
  little: {
    key: 'first.little',
    kind: 'special',
    text: "What's something small about us you never want to forget?",
  },
  laugh: {
    key: 'first.laugh',
    kind: 'special',
    text: "What's the funniest thing that's happened to us?",
  },
  real: {
    key: 'first.real',
    kind: 'special',
    text: "What's one thing you'd love us to talk about soon?",
  },
  forward: {
    key: 'first.forward',
    kind: 'special',
    text: "What's something you can't wait to do together?",
  },
  none: {
    key: 'first.none',
    kind: 'special',
    text: "What's one thing about us you'd never want to change?",
  },
};

export function anniversaryPrompt(years: number): Prompt {
  if (years <= 1) {
    return {
      key: 'special.anniversary.1',
      kind: 'special',
      text: 'One year. What surprised you most about us?',
    };
  }
  return {
    key: `special.anniversary.${years}`,
    kind: 'special',
    text: `${years} years. What's your favorite thing about us now that you didn't know at the start?`,
  };
}

export function kindForWeekday(weekday: number): QuestionKind {
  return WEEKDAY_KIND[((weekday % 7) + 7) % 7];
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable permutation of 0..9 for this couple and kind. */
export function kindOrder(coupleId: string, kind: QuestionKind): number[] {
  const rand = mulberry32(hashString(`${coupleId}:${kind}`));
  const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const swap = order[i];
    order[i] = order[j];
    order[j] = swap;
  }
  return order;
}

export const QUESTION_KINDS: QuestionKind[] = [
  'good_news',
  'thank_you',
  'snapshot',
  'play',
  'plans',
  'remember',
  'check_in',
];

/** Plus can answer from another day's kind. The scheduled kind is not in the list. */
export function bonusKinds(today: QuestionKind): QuestionKind[] {
  return QUESTION_KINDS.filter((kind) => kind !== today);
}

export function bonusQuestion(coupleId: string, kind: QuestionKind, occurrence = 0): Prompt {
  return promptAt(coupleId, kind, occurrence);
}

export function promptAt(coupleId: string, kind: QuestionKind, occurrence: number): Prompt {
  const order = kindOrder(coupleId, kind);
  const slot = order[((occurrence % 10) + 10) % 10];
  return PROMPTS[kind][slot];
}

/** The next prompt in the couple's order. Never the one they already have. */
export function swapFrom(coupleId: string, current: Prompt): Prompt {
  if (current.kind === 'special') {
    const kind = 'good_news';
    const first = promptAt(coupleId, kind, 0);
    if (first.key !== current.key) return first;
    return promptAt(coupleId, kind, 1);
  }
  const order = kindOrder(coupleId, current.kind);
  const index = PROMPTS[current.kind].findIndex((prompt) => prompt.key === current.key);
  const pos = Math.max(0, order.indexOf(index));
  const next = order[(pos + 1) % 10];
  return PROMPTS[current.kind][next];
}

export function findPrompt(key: string | null | undefined): Prompt | null {
  if (!key) return null;
  if (key === FULL_MOON_PROMPT.key) return FULL_MOON_PROMPT;
  if (key.startsWith('special.anniversary')) {
    const years = Number(key.split('.').pop());
    if (Number.isFinite(years)) return anniversaryPrompt(years);
  }
  for (const prompt of Object.values(FIRST_NIGHT)) {
    if (prompt.key === key) return prompt;
  }
  for (const kind of Object.keys(PROMPTS) as QuestionKind[]) {
    const found = PROMPTS[kind].find((prompt) => prompt.key === key);
    if (found) return found;
  }
  return null;
}

export interface TonightQuestionInput {
  coupleId: string;
  weekday: number;
  /** How many times this kind has already been asked, before tonight. */
  occurrence?: number;
  firstNight?: boolean;
  moreOf?: MoreOf | null;
  fullMoon?: boolean;
  anniversaryYears?: number | null;
  /** When set, tonight is the swapped prompt instead of the scheduled one. */
  swappedKey?: string | null;
}

export function tonightQuestion(input: TonightQuestionInput): Prompt {
  if (input.swappedKey) {
    const swapped = findPrompt(input.swappedKey);
    if (swapped) return swapped;
  }
  if (input.firstNight) return FIRST_NIGHT[input.moreOf ?? 'none'];
  if (input.anniversaryYears != null && input.anniversaryYears >= 1) {
    return anniversaryPrompt(input.anniversaryYears);
  }
  if (input.fullMoon) return FULL_MOON_PROMPT;
  return promptAt(input.coupleId, kindForWeekday(input.weekday), input.occurrence ?? 0);
}

export function promptPassesCopyRules(text: string): boolean {
  if (text.includes('\u2014') || text.includes('\u2013') || text.includes('!')) return false;
  return text.endsWith('?') || text.endsWith('.');
}

export const ANSWER_PLACEHOLDER: Record<QuestionKind, string> = {
  good_news: 'Something that went right, even a little.',
  thank_you: "Be specific. They'll love that.",
  snapshot: 'Add a photo, or tell me about it.',
  play: 'First answer that comes to mind.',
  plans: 'Big or tiny, both count.',
  remember: 'Tell it like a story.',
  check_in: 'One word, then one line.',
};

export const ANSWER_MAX = 280;
export const VOICE_SECONDS_FREE = 15;
export const VOICE_SECONDS_PLUS = 60;
