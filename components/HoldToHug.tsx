import React, { useEffect, useRef } from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { haptic } from '@/lib/haptics';
import { HOLD_TO_SEND_MS } from '@/lib/hug';
import { palette, tint } from '@/constants/colors';
import { radius, space } from '@/constants/tokens';
import { type as text } from '@/constants/typography';

interface Props {
  onComplete: () => void;
  disabled?: boolean;
  label?: string;
}

/**
 * Press and hold. A tap does nothing. The ring fills while the finger stays
 * down, and the send only happens once the hold finishes.
 */
export function HoldToHug({ onComplete, disabled, label = 'Hold to send a hug' }: Props) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sent = useRef(false);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(() => clear, []);

  const ring = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const begin = () => {
    if (disabled || sent.current) return;
    sent.current = false;
    haptic.holdStart();
    progress.value = reduceMotion ? 1 : withTiming(1, { duration: HOLD_TO_SEND_MS, easing: Easing.linear });
    timer.current = setTimeout(() => {
      sent.current = true;
      onComplete();
    }, HOLD_TO_SEND_MS);
  };

  const end = () => {
    if (sent.current) return;
    clear();
    progress.value = withTiming(0, { duration: 140 });
  };

  return (
    <Pressable
      style={[styles.hold, disabled && styles.holdDisabled]}
      onPressIn={begin}
      onPressOut={end}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Press and hold until it sends"
    >
      <Animated.View style={[styles.fill, ring]} />
      <Ionicons name="heart" size={16} color={palette.accent.heart} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hold: {
    minHeight: 52,
    borderRadius: radius.full,
    borderCurve: 'continuous',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: tint.heart(0.4),
    backgroundColor: tint.heart(0.08),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
  },
  holdDisabled: { opacity: 0.45 },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: tint.heart(0.22),
  },
  label: { ...text.label, color: palette.accent.heart },
});
