import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * The haptic map. A Settings switch and the system setting both have to allow it.
 * Web never buzzes. Failures are swallowed so a missing engine cannot surface.
 */

let hapticsOn = true;

const HAPTICS_KEY = 'lunara_haptics_v1';

export async function loadHapticsEnabled(): Promise<void> {
  const stored = await AsyncStorage.getItem(HAPTICS_KEY);
  if (stored === '0') hapticsOn = false;
  if (stored === '1') hapticsOn = true;
}

export async function saveHapticsEnabled(on: boolean): Promise<void> {
  hapticsOn = on;
  await AsyncStorage.setItem(HAPTICS_KEY, on ? '1' : '0');
}

export function hapticsEnabled(): boolean {
  return hapticsOn;
}

const canBuzz = Platform.OS !== 'web';

function run(fn: () => Promise<void>) {
  if (!canBuzz || !hapticsOn) return;
  fn().catch(() => {});
}

export const haptic = {
  press: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  selection: () => run(() => Haptics.selectionAsync()),
  seal: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid)),
  settle: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)),
  swap: () => run(() => Haptics.selectionAsync()),
  holdPulse: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)),
  holdSend: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  holdReceive: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)),
  paws: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  stone: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  reply: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  milestone: () => {
    run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
    setTimeout(() => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)), 80);
  },
  error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  /** Older call sites. Same light press as a button. */
  tap: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  reaction: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  recordStart: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)),
  recordStop: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  unlock: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid)),
  revealSequence: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  holdStart: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)),
};
