import { Platform } from 'react-native';
import { ExtensionStorage } from '@bacons/apple-targets';
import { WIDGET_DROP_IMAGE, type WidgetDropPayload, emptyWidgetDrop } from '@/lib/drops';

export const APP_GROUP = 'group.com.lunara.app.widget';
/** Filename written into the app group. The extension reads this name. */
export const WIDGET_DROP_FILENAME = WIDGET_DROP_IMAGE;

const storage = Platform.OS === 'ios' ? new ExtensionStorage(APP_GROUP) : null;

/**
 * What tonight looks like from the home screen, without opening the app.
 *
 * The widget is the cheapest daily touchpoint Lunara has, so it carries state
 * rather than decoration: whether tonight is still open, whether the partner is
 * waiting, whether a reveal is sitting there unread. Those are the three moments
 * worth walking across the room for.
 *
 * Deliberately *not* on the widget: anything either partner wrote. A home
 * screen is visible to whoever is holding the phone, and the reveal gate would
 * mean nothing if the words leaked onto a lock screen.
 */
export type WidgetStatus =
  /** No couple yet, or an invite that nobody has accepted. */
  | 'unpaired'
  /** Tonight's three are still blank. */
  | 'open'
  /** You've shared; they haven't yet. */
  | 'waiting'
  /** Both shared, nothing opened yet — the highest-intent state there is. */
  | 'ready'
  /** Done for tonight. */
  | 'complete';

export interface WidgetData {
  streak: number;
  status: WidgetStatus;
  atRisk: boolean;
  streakProtected: boolean;
  /** Tonight, Memories, or a countdown. Answer text is never written here. */
  state: string;
  partnerName: string;
  weekDots: string;
  countdown: string;
  drop?: WidgetDropPayload;
  /** Sky behind the partner light. Empty means the usual night. */
  mood?: string;
  doodleImage?: string;
}

/**
 * Push the latest snapshot to the iOS home screen widget. No-ops off iOS.
 *
 * Deliberately carries no entitlement. This used to write an `isPro` key
 * described here as gating "a Lunara Pro perk", but nothing was ever gated:
 * `targets/widget/` never reads the key, there is no locked state to render,
 * and `PREMIUM_FEATURES` (lib/entitlements.ts) does not sell the widget — so the
 * comment claimed a paid feature the app gives away. It also cost a real
 * WidgetKit reload every time an entitlement changed, spending the daily budget
 * on a value with no reader. The widget is free for everyone, and says so by
 * not mentioning it.
 */
export function updateWidgetData(data: WidgetData): void {
  if (!storage) return;
  storage.set('streak', data.streak);
  storage.set('status', data.status);
  storage.set('atRisk', data.atRisk ? 1 : 0);
  storage.set('streakProtected', data.streakProtected ? 1 : 0);
  storage.set('state', data.state);
  storage.set('partnerName', data.partnerName);
  storage.set('weekDots', data.weekDots);
  storage.set('countdown', data.countdown);
  const drop = data.drop ?? emptyWidgetDrop();
  storage.set('dropId', drop.dropId);
  storage.set('dropKind', drop.dropKind);
  storage.set('dropCaption', drop.dropCaption);
  storage.set('dropFrom', drop.dropFrom);
  storage.set('dropAt', drop.dropAt);
  storage.set('dropImage', drop.dropImage);
  if (data.mood !== undefined) storage.set('mood', data.mood);
  if (data.doodleImage) storage.set('doodleImage', data.doodleImage);
  // Kept for widgets built against the previous key set, so an app update that
  // lands before the extension update doesn't blank the home screen.
  storage.set('ritualComplete', data.status === 'complete' ? 1 : 0);
  storage.set('isPaired', data.status === 'unpaired' ? 0 : 1);
  ExtensionStorage.reloadWidget();
}

export const WIDGET_DOODLE_FILENAME = 'latest-doodle.png';

export function updateWidgetDoodle(): void {
  if (!storage) return;
  storage.set('doodleImage', WIDGET_DOODLE_FILENAME);
  ExtensionStorage.reloadWidget();
}

export function updateWidgetMood(mood: string): void {
  if (!storage) return;
  storage.set('mood', mood);
  ExtensionStorage.reloadWidget();
}
