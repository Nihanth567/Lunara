import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';

export default function SinceScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const year = new Date().getFullYear() - 1;
  const [value, setValue] = useState(`${year}-01`);
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>When did it start?</Text>
      <Text style={[type.body, { color: colors.text2 }]}>We'll mark your anniversary so you never have to.</Text>
      <Text style={[type.headline, { color: colors.text }]}>{value}</Text>
      <PrimaryButton
        label="Continue"
        onPress={() => {
          void AsyncStorage.setItem('lunara_together_since_v1', `${value}-01`).then(() => router.push('/(onboarding)/auth'));
        }}
      />
      <TextButton label="Skip" onPress={() => router.push('/(onboarding)/auth')} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 80, gap: space.s4 },
});
