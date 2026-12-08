import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { StarField } from '@/components/StarField';
import { SpringPressable } from '@/components/SpringPressable';
import { LunaraButton } from '@/components/LunaraButton';
import { PixelSprite } from '@/components/PixelSprite';
import { useApp } from '@/context/AppContext';
import { ART } from '@/lib/artManifest';
import { supabase } from '@/lib/supabase';
import {
  canStartPromise,
  promiseCopy,
  promiseLimitCopy,
  promiseProgress,
  type PromiseProgress,
} from '@/lib/promises';
import { haptic } from '@/lib/haptics';
import { gradients, palette } from '@/constants/colors';
import { PIXEL_HEX } from '@/lib/pixelPalette';
import { space } from '@/constants/tokens';
import { type as text } from '@/constants/typography';

interface PromiseRow {
  id: string;
  title: string;
  schedule: string;
  completed: boolean;
  proofs: string[];
}

export default function PromisesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { couple, user, notificationSettings } = useApp();
  const [rows, setRows] = useState<PromiseRow[]>([]);
  const [title, setTitle] = useState('');
  const [schedule, setSchedule] = useState('');
  const [saving, setSaving] = useState(false);
  const premium = couple?.isSubscribed ?? false;
  const members = couple?.isDemoMode
    ? [user?.id ?? 'me', 'demo-partner']
    : [user?.id, couple?.partnerId].filter((id): id is string => Boolean(id));
  const active = rows.filter((row) => !row.completed).length;

  const load = useCallback(async () => {
    if (!couple) return;
    if (couple.isDemoMode) {
      const raw = await AsyncStorage.getItem(`lunara_promises:${couple.id}`);
      setRows(raw ? JSON.parse(raw) : []);
      return;
    }
    const { data } = await supabase
      .from('promises')
      .select('id, title, schedule, completed_at')
      .eq('couple_id', couple.id)
      .order('created_at', { ascending: false });
    const ids = (data ?? []).map((row) => row.id);
    const { data: proofs } = ids.length
      ? await supabase.from('promise_proofs').select('promise_id, user_id').in('promise_id', ids)
      : { data: [] };
    setRows(
      (data ?? []).map((row) => ({
        id: row.id,
        title: row.title,
        schedule: row.schedule,
        completed: Boolean(row.completed_at),
        proofs: (proofs ?? []).filter((proof) => proof.promise_id === row.id).map((proof) => proof.user_id),
      })),
    );
  }, [couple]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const create = async () => {
    if (!couple || saving) return;
    if (!canStartPromise(active, premium)) {
      Alert.alert('One at a time', promiseLimitCopy());
      return;
    }
    setSaving(true);
    try {
      if (couple.isDemoMode) {
        const next = [{ id: `${Date.now()}`, title: title.trim(), schedule: schedule.trim(), completed: false, proofs: [] }, ...rows];
        await AsyncStorage.setItem(`lunara_promises:${couple.id}`, JSON.stringify(next));
        setRows(next);
      } else {
        const { error } = await supabase.rpc('create_promise', { p_title: title.trim(), p_schedule: schedule.trim() });
        if (error) throw new Error(error.message);
        await load();
      }
      setTitle('');
      setSchedule('');
      haptic.selection();
    } catch (error) {
      haptic.error();
      Alert.alert('Couldn’t save that', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setSaving(false);
    }
  };

  const nudge = async () => {
    if (!couple?.partnerId || !notificationSettings.enabled) {
      Alert.alert('Reminders are off', 'Turn notifications on in Us if you want a single gentle note. Nothing is sent otherwise.');
      return;
    }
    const { error } = await supabase.functions.invoke('send-nudge', {
      body: { target_user_id: couple.partnerId, couple_id: couple.id, kind: 'promise' },
    });
    if (error) {
      haptic.error();
      Alert.alert('That didn’t send', 'They’ll still see it in the loft.');
      return;
    }
    haptic.success();
  };

  return (
    <LinearGradient colors={gradients.screen} style={styles.screen}>
      <StarField />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, padding: space.xl, gap: 14, paddingBottom: insets.bottom + 32 }}>
        <SpringPressable onPress={() => router.back()}><Text style={styles.back}>Back</Text></SpringPressable>
        <Text style={styles.title}>Promises</Text>
        <Text style={styles.body}>A small thing you both do. A photo proves it. Missing a day changes nothing.</Text>
        {ART.fox('kit', 'idle') ? <PixelSprite grid={ART.fox('kit', 'idle')!} scale={3} /> : null}
        <TextInput value={title} onChangeText={setTitle} placeholder="A walk after dinner" placeholderTextColor={palette.content[2]} style={styles.input} maxLength={80} />
        <TextInput value={schedule} onChangeText={setSchedule} placeholder="Optional — evenings" placeholderTextColor={palette.content[2]} style={styles.input} maxLength={80} />
        <LunaraButton title="Set this promise" onPress={() => void create()} loading={saving} disabled={title.trim().length === 0} />
        {rows.map((row) => {
          const progress: PromiseProgress = row.completed ? 'kept' : promiseProgress(row.proofs, members.length >= 2 ? members : [user?.id ?? 'me', 'partner']);
          const mine = row.proofs.includes(user?.id ?? '');
          return (
            <View key={row.id} style={styles.card}>
              <Text style={styles.name}>{row.title}</Text>
              {row.schedule ? <Text style={styles.body}>{row.schedule}</Text> : null}
              <Text style={styles.body}>{promiseCopy(progress)}</Text>
              {progress === 'kept' ? null : (
                <SpringPressable
                  onPress={() => router.push({ pathname: '/drop', params: { promise: row.id } } as never)}
                  style={styles.action}
                >
                  <Text style={styles.actionText}>{mine ? 'Photo sent' : 'Prove it with a photo'}</Text>
                </SpringPressable>
              )}
              {progress === 'waiting' && !mine ? null : progress === 'waiting' ? (
                <SpringPressable onPress={() => void nudge()} style={styles.action}>
                  <Text style={styles.actionText}>One gentle note</Text>
                </SpringPressable>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  back: { ...text.callout, color: palette.content[1] },
  title: { fontFamily: 'PressStart2P_400Regular', fontSize: 12, color: palette.content[0], lineHeight: 18 },
  body: { ...text.callout, color: palette.content[1] },
  input: { ...text.body, color: palette.content[0], backgroundColor: palette.ink[2], borderRadius: 16, padding: 14, borderWidth: 2, borderColor: PIXEL_HEX[1] },
  card: { backgroundColor: palette.ink[2], borderRadius: 16, padding: 14, gap: 6, borderWidth: 2, borderColor: PIXEL_HEX[1] },
  name: { ...text.label, color: palette.content[0] },
  action: { alignSelf: 'flex-start', paddingVertical: 8 },
  actionText: { ...text.label, color: palette.accent.glow },
});
