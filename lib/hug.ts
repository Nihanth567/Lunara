/**
 * Hold-to-send. Long enough that a tap cannot fire it, short enough that it
 * still feels like reaching over.
 */
export const HOLD_TO_SEND_MS = 680;

export function holdCompleted(heldMs: number, requiredMs: number = HOLD_TO_SEND_MS): boolean {
  return heldMs >= requiredMs;
}
