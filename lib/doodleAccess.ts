/** Doodles are free. Only the couple can read them. The rate limit stays quiet. */

export const DOODLE_WINDOW_MS = 60 * 60 * 1000;
export const DOODLE_HOUR_LIMIT = 30;

export function canReadDoodle(viewerId: string, memberIds: string[]): boolean {
  return memberIds.includes(viewerId);
}

export function doodleSendAllowed(sentAt: number[], now: number): boolean {
  const recent = sentAt.filter((at) => now - at < DOODLE_WINDOW_MS && now - at >= 0);
  return recent.length < DOODLE_HOUR_LIMIT;
}
