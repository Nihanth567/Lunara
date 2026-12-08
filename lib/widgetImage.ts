import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { APP_GROUP, WIDGET_DOODLE_FILENAME, WIDGET_DROP_FILENAME } from '@/lib/widget';

/**
 * The photo the widget draws, written into the App Group container the
 * extension can read. UserDefaults carries the caption; the pixels live in
 * a file, because a home-screen image does not belong in a defaults plist.
 *
 * No-ops off iOS, and no-ops when the container is not there yet (a dev
 * client built before the app group). Tonight must still open.
 */
export function writeSharedWidgetImage(bytes: Uint8Array | null): void {
  if (Platform.OS !== 'ios') return;
  try {
    const dir = Paths.appleSharedContainers[APP_GROUP];
    if (!dir) return;
    const file = new File(dir, WIDGET_DROP_FILENAME);
    if (!bytes || bytes.byteLength === 0) {
      if (file.exists) file.delete();
      return;
    }
    file.write(bytes);
  } catch {
    // A missing container is a widget that keeps its previous picture.
  }
}

export function writeSharedDoodle(bytes: Uint8Array | null): void {
  if (Platform.OS !== 'ios') return;
  try {
    const dir = Paths.appleSharedContainers[APP_GROUP];
    if (!dir) return;
    const file = new File(dir, WIDGET_DOODLE_FILENAME);
    if (!bytes || bytes.byteLength === 0) {
      if (file.exists) file.delete();
      return;
    }
    file.write(bytes);
  } catch {
    // The doodle still stays in Memories if the widget container is missing.
  }
}
