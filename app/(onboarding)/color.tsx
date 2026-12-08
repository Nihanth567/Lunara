import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type } from '@/constants/type';
import { partnerColors, space, useTheme } from '@/constants/theme';
import { PrimaryButton } from '@/components/ui/Chrome';
import { SpringPressable } from '@/components/SpringPressable';
import { haptic } from '@/lib/haptics';

export default function ColorScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [picked, setPicked] = useState(partnerColors[0].name);
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>Pick your color.</Text>
      <Text style={[type.body, { color: colors.text2 }]}>This is how you'll show up in the cove.</Text>
      <View style={styles.row}>
        {partnerColors.map((color) => (
          <SpringPressable
            key={color.name}
            haptic="selection"
            onPress={() => {
              haptic.selection();
              setPicked(color.name);
            }}
            style={[styles.swatch, { backgroundColor: color.day, borderColor: picked === color.name ? colors.text : colors.line }]}
            accessibilityLabel={color.label}
          >
            <View />
          </SpringPressable>
        ))}
      </View>
      <PrimaryButton
        label="Continue"
        onPress={() => {
          void AsyncStorage.setItem('lunara_color_v1', picked).then(() => router.push('/(onboarding)/more-of'));
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 80, gap: space.s4 },
  row: { flexDirection: 'row', gap: space.s3 },
  swatch: { width: 44, height: 44, borderRadius: 22, borderWidth: 2 },
});
