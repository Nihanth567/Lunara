/**
 * Tonight in the Loft: three lanterns, the night walk, the morning postcard.
 *
 * A lantern lights only when both partners have something on that card.
 * The walk begins once the night is open together. The postcard is for the
 * next morning, and opening it is optional.
 */

export type CardKey = 'grateful' | 'cute' | 'grow';

export const LANTERN_CARDS: CardKey[] = ['grateful', 'cute', 'grow'];

export interface NightCards {
  grateful: string;
  cute: string;
  grow: string;
  partnerGrateful: string;
  partnerCute: string;
  partnerGrow: string;
  submitted: boolean;
  partnerSubmitted: boolean;
}

function filled(value: string | undefined): boolean {
  return Boolean(value && value.trim().length > 0);
}

export function lanternsLit(night: NightCards | null): CardKey[] {
  if (!night || !night.submitted || !night.partnerSubmitted) return [];
  return LANTERN_CARDS.filter((card) => {
    if (card === 'grateful') return filled(night.grateful) && filled(night.partnerGrateful);
    if (card === 'cute') return filled(night.cute) && filled(night.partnerCute);
    return filled(night.grow) && filled(night.partnerGrow);
  });
}

/** Both finished and the reveal has been opened. The fox may leave the window. */
export function nightWalkReady(input: { bothSubmitted: boolean; revealed: boolean }): boolean {
  return input.bothSubmitted && input.revealed;
}

/**
 * The postcard is waiting on a morning after a finished night, until someone
 * opens it. `openedOn` is the date key they opened, if they have.
 */
export function postcardReady(input: {
  finishedOn: string | null;
  today: string;
  openedOn: string | null;
}): boolean {
  if (!input.finishedOn) return false;
  if (input.finishedOn >= input.today) return false;
  return input.openedOn !== input.finishedOn;
}

export function postcardLine(sharedNights: number): string {
  if (sharedNights <= 1) return 'The fox came back with a small warm stone from the roof.';
  if (sharedNights < 8) return 'It watched the moon and brought the quiet back inside.';
  return 'A short walk, a long moon, and the loft still lit when it returned.';
}

/** A keepsake from the walk. Cosmetic, never required to continue. */
export function walkKeepsake(sharedNights: number): { id: string; name: string } {
  const keepsakes = [
    { id: 'pebble', name: 'A roof pebble' },
    { id: 'thread', name: 'A loose thread of light' },
    { id: 'leaf', name: 'A night leaf' },
    { id: 'bell', name: 'A tiny brass bell' },
  ];
  const index = Math.max(0, sharedNights) % keepsakes.length;
  return keepsakes[index];
}
