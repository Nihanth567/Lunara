import React, { useState } from 'react';
import { Alert, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SpringPressable } from '@/components/SpringPressable';
import { freezeOfferCopy } from '@/lib/streakFreeze';
import { haptic } from '@/lib/haptics';
import { palette, tint } from '@/constants/colors';
import { radius, space } from '@/constants/tokens';
import { type as text } from '@/constants/typography';

interface Props {
  remaining: number;
  onUse: () => Promise<void>;
}

/** A quiet offer. Leaving it unused is a complete answer. */
export function StreakFreezeCard({ remaining, onUse }: Props) {
  const [busy, setBusy] = useState(false);
  const copy = freezeOfferCopy(remaining);

  const use = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await onUse();
      haptic.success();
    } catch (error) {
      haptic.error();
      Alert.alert(
        'Couldn’t rest that night',
        error instanceof Error ? error.message : 'Try again in a moment.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.card}>
      <Ionicons name="moon-outline" size={18} color={palette.accent.moon} />
      <View style={styles.copy}>
        <Text style={styles.title}>{copy.title}</Text>
        <Text style={styles.body}>{copy.body}</Text>
      </View>
      <SpringPressable onPress={() => void use()} disabled={busy} style={styles.button} haptic="selection">
        <Text style={styles.buttonText}>{busy ? 'Resting…' : 'Rest it'}</Text>
      </SpringPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.ink[2],
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: tint.moon(0.28),
    padding: space.lg,
    gap: space.sm,
  },
  copy: { gap: 4 },
  title: { ...text.heading, fontSize: 18, color: palette.content[0] },
  body: { ...text.callout, color: palette.content[1] },
  button: {
    alignSelf: 'flex-start',
    minHeight: 44,
    paddingHorizontal: space.lg,
    borderRadius: radius.full,
    backgroundColor: tint.moon(0.16),
    justifyContent: 'center',
  },
  buttonText: { ...text.label, color: palette.content[0] },
});
