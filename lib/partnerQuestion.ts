/** One partner writes Sunday's question. If they don't, the bank is used with no fuss. */

export const QUESTION_EVENING_HOUR = 18;

export const QUESTION_STARTERS = [
  'What made you smile today?',
  'What do you want me to know tonight?',
  'Where should we go next?',
];

const BLOCKED = ['suicide', 'kill myself', 'bomb'];

export function questionWeekIndex(nightDate: string): number {
  const [year, month, day] = nightDate.split('-').map(Number);
  const utc = Date.UTC(year, month - 1, day);
  const epoch = Date.UTC(2026, 0, 5);
  const days = Math.floor((utc - epoch) / 86_400_000);
  return Math.floor(days / 7);
}

export function questionWriter(nightDate: string, memberIds: string[]): string | null {
  const members = [...new Set(memberIds.filter(Boolean))].sort();
  if (members.length < 2) return members[0] ?? null;
  return members[questionWeekIndex(nightDate) % 2];
}

export function isWriterDay(nightDate: string, weekday = 0): boolean {
  const [year, month, day] = nightDate.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay() === weekday;
}

export function questionTextOk(text: string): boolean {
  const lowered = text.toLowerCase();
  return text.trim().length > 0 && text.trim().length <= 180 && !BLOCKED.some((word) => lowered.includes(word));
}

export function tonightQuestionChoice(input: {
  nightDate: string;
  weekday: number;
  hour: number;
  writerId: string | null;
  meId: string;
  custom: { text: string; authorName: string } | null;
  bank: string;
}): { text: string; askedBy: string | null; promptToWrite: boolean } {
  if (input.custom && questionTextOk(input.custom.text)) {
    return { text: input.custom.text.trim(), askedBy: input.custom.authorName, promptToWrite: false };
  }
  const writingDay = isWriterDay(input.nightDate, input.weekday) && input.writerId === input.meId;
  if (writingDay && input.hour < QUESTION_EVENING_HOUR) {
    return { text: input.bank, askedBy: null, promptToWrite: true };
  }
  return { text: input.bank, askedBy: null, promptToWrite: false };
}
