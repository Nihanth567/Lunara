import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { PrimaryButton } from '@/components/ui/Chrome';
import { promiseStatusCopy } from '@/lib/promises';

export default function PromiseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>Promise</Text>
      <Text style={[type.callout, { color: colors.text2 }]}>{id}</Text>
      <Text style={[type.body, { color: colors.text }]}>{promiseStatusCopy('open', 'your partner', false)}</Text>
      <PrimaryButton label="I did my part" onPress={() => {}} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 72, gap: space.s4 },
});
