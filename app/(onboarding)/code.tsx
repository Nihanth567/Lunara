import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { type } from '@/constants/type';
import { radius, space, useTheme } from '@/constants/theme';
import { PrimaryButton } from '@/components/ui/Chrome';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/context/AppContext';
import { normalizeInviteCode } from '@/lib/inviteLinks';

export default function CodeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { joinCouple } = useApp();
  const [code, setCode] = useState('');
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>Enter your invite code.</Text>
      <TextInput
        value={code}
        onChangeText={(value) => setCode(normalizeInviteCode(value))}
        autoCapitalize="characters"
        maxLength={6}
        style={[type.display, styles.input, { color: colors.text, backgroundColor: colors.surface2 }]}
      />
      <PrimaryButton
        label="Join"
        disabled={code.length < 6}
        onPress={() => {
          void joinCouple(code).then(() => {
            haptic.success();
            router.replace('/(onboarding)/joined');
          }).catch((error: unknown) => {
            haptic.error();
            const message = error instanceof Error ? error.message : '';
            if (/own/i.test(message)) Alert.alert("That's your own code.", 'Send it to your partner instead.');
            else if (/used/i.test(message)) Alert.alert('This invite has already been used.', 'Ask for a new one.');
            else Alert.alert("That code doesn't match anyone.", 'Check the letters and try again.');
          });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 80, gap: space.s4 },
  input: { borderRadius: radius.input, padding: space.s4, letterSpacing: 4 },
});
