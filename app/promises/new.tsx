import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { type } from '@/constants/type';
import { radius, space, useTheme } from '@/constants/theme';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/context/AppContext';
import { canStartPromise, promiseLimitCopy } from '@/lib/promises';
import { isPro } from '@/lib/entitlements';
import { supabase } from '@/lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function NewPromise() {
  const { colors } = useTheme();
  const router = useRouter();
  const { couple } = useApp();
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState<'photo' | 'tick'>('tick');
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'none'>('week');
  const allowed = canStartPromise(0, isPro(couple));

  const save = async () => {
    if (!title.trim()) return;
    if (!allowed) return;
    try {
      if (couple?.isDemoMode) {
        const raw = await AsyncStorage.getItem(`lunara_promises:${couple.id}`);
        const list = raw ? JSON.parse(raw) as unknown[] : [];
        list.push({ id: `p-${Date.now()}`, title: title.trim(), mode, timeframe, proofs: [] });
        await AsyncStorage.setItem(`lunara_promises:${couple.id}`, JSON.stringify(list));
      } else {
        const { error } = await supabase.rpc('create_shared_promise', {
          p_title: title.trim(),
          p_mode: mode,
          p_timeframe: timeframe,
        });
        if (error) throw new Error(error.message);
      }
      haptic.success();
      router.back();
    } catch (error) {
      haptic.error();
      Alert.alert('That promise did not save.', error instanceof Error ? error.message : 'Try again.');
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>What's the promise?</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Walk after dinner"
        placeholderTextColor={colors.text3}
        style={[type.body, styles.input, { color: colors.text, backgroundColor: colors.surface2 }]}
      />
      <Text style={[type.headline, { color: colors.text }]}>How do you keep it?</Text>
      <TextButton label={mode === 'photo' ? 'Both send a photo' : 'Both tick it off'} onPress={() => setMode(mode === 'photo' ? 'tick' : 'photo')} />
      <Text style={[type.headline, { color: colors.text }]}>By when?</Text>
      <TextButton label={timeframe === 'week' ? 'This week' : timeframe === 'month' ? 'This month' : 'No rush'} onPress={() => setTimeframe(timeframe === 'week' ? 'month' : timeframe === 'month' ? 'none' : 'week')} />
      {allowed ? (
        <PrimaryButton label="Make the promise" onPress={() => void save()} disabled={!title.trim()} />
      ) : (
        <>
          <Text style={[type.body, { color: colors.text2 }]}>{promiseLimitCopy()}</Text>
          <PrimaryButton label="See Plus" onPress={() => router.push('/(modals)/paywall')} />
          <TextButton label="Finish the other one first" onPress={() => router.back()} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 72, gap: space.s3 },
  input: { borderRadius: radius.input, padding: space.s4 },
});
