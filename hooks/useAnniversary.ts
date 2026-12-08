import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/context/AppContext';
import { nextAnniversary, parseTogetherSince } from '@/lib/anniversary';
import { todayKey } from '@/lib/streak';
import { scheduleAnniversaryReminder } from '@/services/notifications';

function storageKey(coupleId: string): string {
  return `lunara_together_since_v1:${coupleId}`;
}

/**
 * The date a couple typed, and the one local reminder that follows it.
 * Reminders only schedule while notifications are already on.
 */
export function useAnniversary() {
  const { couple, notificationSettings } = useApp();
  const [togetherSince, setTogetherSince] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (!couple) {
        if (alive) setReady(true);
        return;
      }
      if (couple.isDemoMode) {
        const raw = await AsyncStorage.getItem(storageKey(couple.id));
        if (alive) {
          setTogetherSince(raw);
          setReady(true);
        }
        return;
      }
      const { data } = await supabase
        .from('couple_markers')
        .select('together_since')
        .eq('couple_id', couple.id)
        .maybeSingle();
      if (alive) {
        setTogetherSince(data?.together_since ?? null);
        setReady(true);
      }
    };
    void load();
    return () => {
      alive = false;
    };
  }, [couple]);

  useEffect(() => {
    if (!ready) return;
    void scheduleAnniversaryReminder(togetherSince, notificationSettings.enabled);
  }, [ready, togetherSince, notificationSettings.enabled]);

  const save = useCallback(
    async (raw: string | null) => {
      if (!couple) throw new Error('Pair with your partner first.');
      const today = todayKey();
      const parsed = raw ? parseTogetherSince(raw, today) : null;
      if (raw && !parsed) throw new Error('Use a real date, like 2019-06-01, that isn’t in the future.');
      if (couple.isDemoMode) {
        if (parsed) await AsyncStorage.setItem(storageKey(couple.id), parsed);
        else await AsyncStorage.removeItem(storageKey(couple.id));
      } else {
        const { error } = await supabase.from('couple_markers').upsert({
          couple_id: couple.id,
          together_since: parsed,
          updated_at: new Date().toISOString(),
        });
        if (error) throw new Error(error.message);
      }
      setTogetherSince(parsed);
      await scheduleAnniversaryReminder(parsed, notificationSettings.enabled);
    },
    [couple, notificationSettings.enabled],
  );

  const upcoming = togetherSince ? nextAnniversary(togetherSince, todayKey()) : null;
  return { togetherSince, ready, save, upcoming };
}
