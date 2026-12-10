import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { maxFontScale, type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { FoxClip } from '@/components/fox/FoxClip';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';

export default function Welcome() {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <View style={styles.fox}>
        <FoxClip pose="meadow" height={240} active={false} />
      </View>
      <Text style={[type.title1, { color: colors.text }]} maxFontSizeMultiplier={1.3}>Stay close, one night at a time.</Text>
      <Text style={[type.body, { color: colors.text2, marginTop: space.s3 }]} maxFontSizeMultiplier={maxFontScale}>
        A plum fox keeps the night with you. Your partner's fox is ember red. They meet when you both answer.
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
  fox: { borderRadius: 28, overflow: 'hidden', marginBottom: space.s5, backgroundColor: '#2A1043' },
});
