import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { FoxClip } from '@/components/fox/FoxClip';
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
      <View style={styles.fox}>
        <FoxClip pose="curious" height={180} />
      </View>
      <Text style={[type.title1, { color: colors.text }]}>May I tap you when it opens?</Text>
      <Text style={[type.body, { color: colors.text2 }]}>
        I'll let you know when {partner} joins and when your notes open. One quiet note a night, at most. You can change that anytime.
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
  screen: { flex: 1, padding: space.s5, paddingTop: 64, gap: space.s4 },
  fox: { borderRadius: 28, overflow: 'hidden', backgroundColor: '#2A1043' },
});
