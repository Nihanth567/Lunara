import type { ReplyValue } from './replies.ts';
import { replyPush } from './replies.ts';

/**
 * Every notification sentence. Partner-triggered notes ignore quiet hours.
 * Lunara's own reminder is capped at one a day and stays inside the window.
 */

export type NoticeCategory =
  | 'joined'
  | 'answered'
  | 'opened'
  | 'reply'
  | 'hold'
  | 'photo'
  | 'note'
  | 'promise'
  | 'reminder'
  | 'recap'
  | 'full_moon'
  | 'anniversary'
  | 'trial';

const PARTNER_TRIGGERED: NoticeCategory[] = [
  'joined',
  'answered',
  'opened',
  'reply',
  'hold',
  'photo',
  'note',
  'promise',
];

export function isPartnerTriggered(category: NoticeCategory): boolean {
  return PARTNER_TRIGGERED.includes(category);
}

/** Quiet hours are 11 pm to 8 am local. Hour is 0-23. */
export function inQuietHours(hour: number): boolean {
  return hour >= 23 || hour < 8;
}

export function mayDeliver(input: {
  category: NoticeCategory;
  hour: number;
  remindersSentToday: number;
}): boolean {
  if (input.category === 'reminder' && input.remindersSentToday >= 1) return false;
  if (!isPartnerTriggered(input.category) && inQuietHours(input.hour)) return false;
  return true;
}

export function truncateQuestion(question: string, max = 60): string {
  const clean = question.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export function notificationBody(input: {
  category: NoticeCategory;
  me?: string;
  partner?: string;
  question?: string;
  reply?: ReplyValue;
  title?: string;
  weekday?: string;
}): string {
  const partner = input.partner || 'your partner';
  const me = input.me || 'Your partner';
  switch (input.category) {
    case 'joined':
      return `${partner} joined you in Lunara.`;
    case 'answered':
      return `${partner} answered tonight's question. Yours opens theirs.`;
    case 'opened':
      return "Tonight's notes are open.";
    case 'reply':
      return replyPush(partner, input.reply ?? 'love');
    case 'hold':
      return `${partner} is thinking of you.`;
    case 'photo':
      return `${partner} sent you a photo.`;
    case 'note':
      return `${partner} sent you a note.`;
    case 'promise':
      return input.title ? `${me} made a promise: ${input.title}` : `${me} made a promise: a new promise`;
    case 'reminder':
      return `Tonight: ${truncateQuestion(input.question || 'one small question')}`;
    case 'recap':
      return 'Your week is ready.';
    case 'full_moon':
      return "Full moon tonight. There's a special question waiting.";
    case 'anniversary':
      return `Happy anniversary, ${me} and ${partner}.`;
    case 'trial':
      return `Your free week of Lunara Plus ends on ${input.weekday || 'Friday'}. Cancel in Settings before then and you won't be charged.`;
    default:
      return 'Lunara';
  }
}

/** A rendered body never quotes an answer. The question on a reminder is the prompt, not a reply. */
export function leaksAnswer(body: string, answer: string): boolean {
  const trimmed = answer.trim();
  if (trimmed.length < 8) return false;
  return body.includes(trimmed);
}
