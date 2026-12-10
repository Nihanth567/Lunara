/** Demo nights used by App Review. The partner answers after you seal, not before. */

export const DEMO_PARTNER_LINE = 'The same, from over here.';
export const DEMO_PARTNER_REPLY = 'love';
export const DEMO_REPLY_DELAY_MS = 20_000;

/** Seven finished nights, none of them today. Offsets are days before today. */
export function demoHistoryOffsets(): number[] {
  return [1, 2, 3, 4, 5, 6, 7];
}

export function scheduleDemoPartner(partnerSubmitted: boolean): boolean {
  return !partnerSubmitted;
}
