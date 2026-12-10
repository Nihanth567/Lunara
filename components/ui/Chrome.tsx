import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { maxFontScale, type } from '@/constants/type';
import { radius, space, useTheme } from '@/constants/theme';
import { SpringPressable } from '@/components/SpringPressable';

export function Screen({ children, footer }: { children: React.ReactNode; footer?: React.ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg, paddingTop: insets.top + space.s4 }]}>
      <View style={styles.body}>{children}</View>
      {footer ? <View style={{ paddingBottom: insets.bottom + 24, paddingHorizontal: space.s5 }}>{footer}</View> : null}
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <SpringPressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={[styles.primary, { backgroundColor: disabled ? colors.surface2 : colors.primary }]}
    >
      <Text style={[type.headline, { color: disabled ? colors.text3 : colors.onPrimary }]} maxFontSizeMultiplier={maxFontScale}>
        {label}
      </Text>
    </SpringPressable>
  );
}

export function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <SpringPressable onPress={onPress} feedback="highlight" haptic="selection" accessibilityRole="button" style={styles.textBtn}>
      <Text style={[type.callout, { color: colors.link, textAlign: 'center' }]} maxFontSizeMultiplier={maxFontScale}>
        {label}
      </Text>
    </SpringPressable>
  );
}

export function Paper({ children }: { children: React.ReactNode }) {
  const { colors, name } = useTheme();
  return (
    <View
      style={[
        styles.paper,
        {
          backgroundColor: colors.surface,
          borderColor: colors.line,
          shadowColor: name === 'light' ? colors.ink : 'transparent',
        },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { flex: 1, paddingHorizontal: space.s5 },
  primary: {
    minHeight: 54,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.s5,
  },
  textBtn: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  paper: {
    borderRadius: radius.card,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    padding: space.s5,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 16,
  },
});
