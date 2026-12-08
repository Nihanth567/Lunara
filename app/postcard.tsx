import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PixelSprite } from '@/components/PixelSprite';
import { SpringPressable } from '@/components/SpringPressable';
import { LunaraButton } from '@/components/LunaraButton';
import { useApp } from '@/context/AppContext';
import { ART } from '@/lib/artManifest';
import { postcardLine, walkKeepsake, lanternsLit } from '@/lib/loft';
import { supabase } from '@/lib/supabase';
import { haptic } from '@/lib/haptics';
import { gradients, palette } from '@/constants/colors';
import { PIXEL_HEX } from '@/lib/pixelPalette';
import { space } from '@/constants/tokens';
import { type as text } from '@/constants/typography';

/**
 * The morning after a night walk. Saving it is a memory, and memories are free.
 */
export default function PostcardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { date } = useLocalSearchParams<{ date?: string }>();
  const { couple, entries, user } = useApp();
  const [saving, setSaving] = useState(false);
  const night = entries.find((entry) => entry.date === date);
  const shared = couple?.togetherPoints ?? 0;
  const line = postcardLine(shared);
  const keepsake = walkKeepsake(shared);
  const lit = lanternsLit(night ?? null);
  const fox = ART.fox('kit', 'walk');

  const save = async () => {
    if (!couple || !date || saving) return;
    setSaving(true);
    try {
      if (couple.isDemoMode) {
        const raw = await AsyncStorage.getItem(`lunara_postcards:${couple.id}`);
        const list = raw ? JSON.parse(raw) : [];
        if (!list.some((item: { date: string }) => item.date === date)) {
          list.push({ date, line, keepsake: keepsake.name });
          await AsyncStorage.setItem(`lunara_postcards:${couple.id}`, JSON.stringify(list));
        }
        await AsyncStorage.setItem(`lunara_postcard_opened:${couple.id}`, date);
      } else {
        const { error } = await supabase.from('postcards').insert({
          couple_id: couple.id,
          date,
          line,
          keepsake: keepsake.name,
          saved_by: user?.id ?? '',
        });
        if (error && !error.message.includes('duplicate')) throw new Error(error.message);
        await AsyncStorage.setItem(`lunara_postcard_opened:${couple.id}`, date);
      }
      haptic.postcard();
      router.back();
    } catch (error) {
      haptic.error();
      Alert.alert('Couldn’t keep that', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <LinearGradient colors={gradients.screen} style={[styles.screen, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.card}>
        {fox ? <PixelSprite grid={fox} scale={3} /> : null}
        <Text style={styles.kicker}>Morning postcard</Text>
        <Text style={styles.line}>{line}</Text>
        <Text style={styles.meta}>
          {lit.length} lantern{lit.length === 1 ? '' : 's'} were lit. {keepsake.name}.
        </Text>
        <Text style={styles.meta}>This stays with your memories. It is not part of Lunara+.</Text>
      </View>
      <LunaraButton title={saving ? 'Saving…' : 'Save to memories'} onPress={() => void save()} loading={saving} />
      <SpringPressable onPress={() => router.back()} feedback="highlight" style={styles.later}>
        <Text style={styles.laterText}>Not this morning</Text>
      </SpringPressable>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: space.xl, gap: space.lg },
  card: {
    backgroundColor: PIXEL_HEX[4],
    borderWidth: 3,
    borderColor: PIXEL_HEX[1],
    borderRadius: 20,
    padding: space.lg,
    gap: space.sm,
    alignItems: 'flex-start',
  },
  kicker: { fontFamily: 'PressStart2P_400Regular', fontSize: 10, color: PIXEL_HEX[1], lineHeight: 16 },
  line: { ...text.prose, color: PIXEL_HEX[1] },
  meta: { ...text.callout, color: PIXEL_HEX[13] },
  later: { alignItems: 'center', padding: 12 },
  laterText: { ...text.callout, color: palette.content[1] },
});
