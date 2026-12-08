import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';
import { useApp } from '@/context/AppContext';
import { askWithReason } from '@/lib/permissions';
import * as Notifications from 'expo-notifications';

export default function NotifyScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { couple } = useApp();
  const partner = couple?.partnerName || 'they';
  const next = () => router.push('/(modals)/paywall');
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>Want to know when it opens?</Text>
      <Text style={[type.body, { color: colors.text2 }]}>
        We'll tell you when {partner} joins and when your notes open. One gentle reminder a night at most. Change it anytime.
      </Text>
      <PrimaryButton
        label="Turn on notifications"
        onPress={() => {
          void askWithReason({
            title: 'Notifications',
            reason: 'So we can tell you when your notes open.',
            allowLabel: 'Turn on notifications',
            check: async () => {
              const current = await Notifications.getPermissionsAsync();
              return { granted: current.granted, status: current.status, canAskAgain: current.canAskAgain };
            },
            request: () => Notifications.requestPermissionsAsync(),
          }).finally(next);
        }}
      />
      <TextButton label="Not now" onPress={next} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 80, gap: space.s4 },
});
