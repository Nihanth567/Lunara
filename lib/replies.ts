/** One-tap replies. Stored values stay short. Older nights keep their old words. */

export const REPLY_CHIPS = [
  { value: 'love', label: 'Love this' },
  { value: 'ha', label: 'Ha' },
  { value: 'more', label: 'Tell me more' },
  { value: 'same', label: 'Same' },
] as const;

export type ReplyValue = (typeof REPLY_CHIPS)[number]['value'];

const LEGACY: Record<string, string> = {
  Love: 'Love this',
  Laughed: 'Ha',
  'Missed you': 'Same',
  Hug: 'Love this',
  Warm: 'Love this',
  Star: 'Love this',
};

export function replyLabel(stored: string | null | undefined): string | null {
  if (!stored) return null;
  const chip = REPLY_CHIPS.find((item) => item.value === stored || item.label === stored);
  if (chip) return chip.label;
  return LEGACY[stored] ?? stored;
}

export function replyValue(stored: string | null | undefined): ReplyValue | null {
  if (!stored) return null;
  const chip = REPLY_CHIPS.find((item) => item.value === stored || item.label === stored);
  return chip?.value ?? null;
}

export function replyPush(partner: string, value: ReplyValue): string {
  if (value === 'more') return `${partner} wants to hear more about tonight's answer.`;
  const label = replyLabel(value);
  return `${partner}: ${label}`;
}
