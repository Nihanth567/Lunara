import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { PrimaryButton } from '@/components/ui/Chrome';
import { SpringPressable } from '@/components/SpringPressable';

const OPTIONS = ['Together', 'Same city, different places', 'Long distance'];

export default function LivingScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [picked, setPicked] = useState(OPTIONS[0]);
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>How do you two live right now?</Text>
      {OPTIONS.map((option) => (
        <SpringPressable
          key={option}
          haptic="selection"
          onPress={() => setPicked(option)}
          style={[styles.row, { backgroundColor: picked === option ? colors.text : colors.surface2 }]}
        >
          <Text style={[type.body, { color: picked === option ? colors.onPrimary : colors.text }]}>{option}</Text>
        </SpringPressable>
      ))}
      <PrimaryButton
        label="Continue"
        onPress={() => {
          void AsyncStorage.setItem('lunara_living_v1', picked).then(() => router.push('/(onboarding)/since'));
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 80, gap: space.s3 },
  row: { borderRadius: 16, padding: space.s4 },
});
