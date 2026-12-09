import React, { useState } from 'react';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';
import { haptic } from '@/lib/haptics';
import { useApp, type RemoteAccountState } from '@/context/AppContext';
import { isGoogleSignInConfigured } from '@/lib/googleSignIn';

async function afterSignIn(
  router: ReturnType<typeof useRouter>,
  account: RemoteAccountState | null,
  completeOnboarding: () => Promise<void>,
) {
  haptic.success();
  const pending = await AsyncStorage.getItem('lunara_pending_name_v1');
  if (!account?.hasCouple) {
    router.replace(pending ? '/(onboarding)/invite' : '/(onboarding)/name');
    return;
  }
  await completeOnboarding();
  router.replace('/(app)');
}

export default function AuthScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { intent } = useLocalSearchParams<{ intent?: string }>();
  const { signInWithApple, signInWithGoogle, refreshSharedState, completeOnboarding, carryPurchaseToAccount, deviceEntitled, updateProfile } = useApp();
  const [pending, setPending] = useState<'apple' | 'google' | null>(null);

  const settle = async (switchedAccount: boolean, hadPurchase: boolean) => {
    if (switchedAccount && hadPurchase) await carryPurchaseToAccount().catch(() => false);
    const name = await AsyncStorage.getItem('lunara_pending_name_v1');
    if (name) await updateProfile({ name }).catch(() => {});
    const account = await refreshSharedState();
    await afterSignIn(router, account, completeOnboarding);
  };

  const run = async (which: 'apple' | 'google') => {
    setPending(which);
    const hadPurchase = deviceEntitled;
    try {
      const result = which === 'apple' ? await signInWithApple() : await signInWithGoogle();
      await settle(result.switchedAccount, hadPurchase);
    } catch (error: unknown) {
      const code = error && typeof error === 'object' && 'code' in error ? String((error as { code?: string }).code) : '';
      if (code !== 'ERR_REQUEST_CANCELED' && code !== 'SIGN_IN_CANCELLED' && code !== '-5') {
        haptic.error();
        Alert.alert('That did not go through.', 'Check your connection and try again.');
      }
    } finally {
      setPending(null);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>Keep your nights safe.</Text>
      <Text style={[type.body, { color: colors.text2 }]}>Your notes stay with you if you change phones.</Text>
      {Platform.OS === 'ios' ? (
        <PrimaryButton label={pending === 'apple' ? 'Continue with Apple' : 'Continue with Apple'} disabled={pending !== null} onPress={() => void run('apple')} />
      ) : null}
      {isGoogleSignInConfigured() ? (
        <TextButton label="Continue with Google" onPress={() => void run('google')} />
      ) : null}
      <Text style={[type.footnote, { color: colors.text2 }]}>
        By continuing you agree to the Terms and Privacy Policy.
      </Text>
      <TextButton label="Terms" onPress={() => router.push('/(modals)/terms')} />
      <TextButton label="Privacy Policy" onPress={() => router.push('/(modals)/privacy')} />
      {intent === 'invite' ? null : (
        <TextButton label="I have an invite" onPress={() => router.push('/(onboarding)/code')} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 80, gap: space.s4 },
});
