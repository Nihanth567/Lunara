import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { PrimaryButton } from '@/components/ui/Chrome';
import { SpringPressable } from '@/components/SpringPressable';
import type { MoreOf } from '@/lib/questions';

const OPTIONS: { id: MoreOf; label: string }[] = [
  { id: 'busy', label: 'Feeling close on busy days' },
  { id: 'distance', label: 'Staying close across the distance' },
  { id: 'little', label: 'Remembering the little things' },
  { id: 'laugh', label: 'Laughing together' },
  { id: 'real', label: 'Talking about the real stuff' },
  { id: 'forward', label: 'Things to look forward to' },
];

export default function MoreOfScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [picked, setPicked] = useState<MoreOf | null>(null);
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>What would you like more of?</Text>
      <Text style={[type.callout, { color: colors.text2 }]}>Pick any. We'll shape your first week around them.</Text>
      {OPTIONS.map((option) => (
        <SpringPressable
          key={option.id}
          haptic="selection"
          onPress={() => setPicked(option.id)}
          style={[styles.pill, { backgroundColor: picked === option.id ? colors.text : colors.surface2 }]}
        >
          <Text style={[type.callout, { color: picked === option.id ? colors.onPrimary : colors.text }]}>{option.label}</Text>
        </SpringPressable>
      ))}
      <PrimaryButton
        label={picked ? 'Continue' : 'Skip'}
        onPress={() => {
          void AsyncStorage.setItem('lunara_more_of_v1', picked ?? '').then(() => router.push('/(onboarding)/living'));
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 72, gap: space.s3 },
  pill: { borderRadius: 12, padding: space.s3 },
});
