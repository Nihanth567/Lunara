import React from 'react';
import { Alert, Platform, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { TextButton } from '@/components/ui/Chrome';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/context/AppContext';
import { isPro } from '@/lib/entitlements';
import { deletionKeepsBilling } from '@/lib/billingCopy';

export default function PrivacySettings() {
  const { colors } = useTheme();
  const router = useRouter();
  const { user, couple, entries, keepsakes, deleteAccount } = useApp();

  const exportAll = async () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        profile: { name: user?.name ?? '' },
        nights: entries.map((entry) => ({
          date: entry.date,
          answer: entry.answer ?? entry.grateful,
          grateful: entry.grateful,
          cute: entry.cute,
          grow: entry.grow,
          photo: entry.answerPhoto ?? null,
          voice: entry.answerVoice ?? null,
          reply: entry.myReaction ?? null,
        })),
        keepsakes: keepsakes.map((item) => ({ question: item.questionKey, answer: item.myAnswer })),
      };
      const path = `${FileSystem.cacheDirectory}lunara-export.json`;
      await FileSystem.writeAsStringAsync(path, JSON.stringify(payload, null, 2));
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(path, { mimeType: 'application/json', UTI: 'public.json' });
      }
      haptic.success();
    } catch {
      haptic.error();
      Alert.alert('Could not export', 'Your copy did not build just now. Try again in a moment.');
    }
  };

  const removeAccount = () => {
    const billing = isPro(couple)
      ? `\n\n${deletionKeepsBilling(Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web')}`
      : '';
    Alert.alert(
      'Delete my account',
      `This erases your profile and every night you wrote. Shared nights leave your partner's Memories too.${billing}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete my account',
          style: 'destructive',
          onPress: () => {
            void deleteAccount()
              .then(() => router.replace('/(onboarding)/welcome'))
              .catch((error: unknown) => {
                haptic.error();
                Alert.alert('Could not delete your account', error instanceof Error ? error.message : 'Try again in a moment.');
              });
          },
        },
      ],
    );
  };

  return (
    <View style={{ padding: space.s5, gap: space.s3 }}>
      <Text style={[type.body, { color: colors.text2 }]}>
        A copy of every night, photo and voice note, yours to keep.
      </Text>
      <TextButton label="Export everything" onPress={() => void exportAll()} />
      <TextButton label="Privacy Policy" onPress={() => router.push('/(modals)/privacy')} />
      <TextButton label="Terms" onPress={() => router.push('/(modals)/terms')} />
      <TextButton label="Delete my account" onPress={removeAccount} />
    </View>
  );
}
