import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { PrimaryButton } from '@/components/ui/Chrome';
import { useApp } from '@/context/AppContext';

export default function JoinedScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { couple } = useApp();
  const name = couple?.partnerName || 'They';
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>You're in.</Text>
      <Text style={[type.body, { color: colors.text2 }]}>
        {name} already answered your first question. Answer yours to open both.
      </Text>
      <PrimaryButton label="Answer" onPress={() => router.replace('/(onboarding)/first-question')} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 80, gap: space.s4 },
});
