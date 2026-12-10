import React, { useState } from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/context/AppContext';
import { inviteShareMessage } from '@/lib/inviteLinks';
import { toDateKey } from '@/lib/streak';

export default function InviteScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { couple, user, createCouple, setCouple, completeOnboarding } = useApp();
  const [code, setCode] = useState(couple?.inviteCode ?? '');
  const [busy, setBusy] = useState(false);
  const me = user?.name || 'I';

  const ensure = async () => {
    if (code) return code;
    setBusy(true);
    try {
      const created = await createCouple();
      setCode(created.inviteCode);
      return created.inviteCode;
    } catch (error) {
      haptic.error();
      Alert.alert('Your invite did not send.', error instanceof Error ? error.message : 'Try again in a moment.');
      return '';
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>Share your invite code.</Text>
      <Text style={[type.body, { color: colors.text2 }]}>{me} saved you a spot in Lunara.</Text>
      {code ? <Text style={[type.display, { color: colors.text }]}>{code}</Text> : null}
      <PrimaryButton
        label="Send invite"
        disabled={busy}
        onPress={() => {
          void (async () => {
            const invite = await ensure();
            if (!invite) return;
            await Share.share({ message: inviteShareMessage(invite) });
          })();
        }}
      />
      <TextButton
        label={code ? `Copy code ${code}` : 'Copy code'}
        onPress={() => {
          void ensure();
        }}
      />
      <TextButton
        label="I'll do it later"
        onPress={() => {
          void (async () => {
            if (!code) await ensure();
            router.push('/(onboarding)/first-question');
          })();
        }}
      />
      <TextButton
        label="Practice with a sample partner"
        onPress={() => {
          void (async () => {
            await setCouple({
              id: `demo-${Date.now()}`,
              partnerName: 'Luna',
              partnerJoined: true,
              startDate: toDateKey(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)),
              currentStreak: 0,
              longestStreak: 0,
              inviteCode: 'DEMO01',
              isDemoMode: true,
              isSubscribed: false,
              togetherPoints: 0,
            });
            await completeOnboarding();
            router.replace('/(app)');
          })();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 80, gap: space.s4 },
});
