import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { maxFontScale, type } from '@/constants/type';
import { partnerColors, space, useTheme } from '@/constants/theme';
import { CoveScene } from '@/components/cove/CoveScene';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';

export default function Welcome() {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <CoveScene me={0} partner={1} timeOfDay={3} meColor={partnerColors[0].night} partnerColor={partnerColors[1].night} width={360} height={260} />
      <Text style={[type.title1, { color: colors.text }]} maxFontSizeMultiplier={1.3}>Stay close, one night at a time.</Text>
      <Text style={[type.body, { color: colors.text2, marginTop: space.s3 }]} maxFontSizeMultiplier={maxFontScale}>
        Sea otters sometimes hold paws while they sleep, so they don't drift apart. Lunara is that, for two people.
      </Text>
      <View style={{ marginTop: space.s6, gap: space.s2 }}>
        <PrimaryButton label="Start" onPress={() => router.push('/(onboarding)/name')} />
        <TextButton label="I have an invite" onPress={() => router.push('/(onboarding)/code')} />
        <TextButton label="Already have an account? Sign in" onPress={() => router.push('/(onboarding)/auth')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 48, justifyContent: 'flex-end', paddingBottom: 40 },
});
