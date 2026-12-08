import React, { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { maxFontScale, type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';
import { SpringPressable } from '@/components/SpringPressable';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/context/AppContext';
import { isPro } from '@/lib/entitlements';
import { deletionKeepsBilling } from '@/lib/billingCopy';
import { supabase } from '@/lib/supabase';
import { canStartPromise } from '@/lib/promises';

export default function UsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { user, couple, entries, keepsakes, signOut, deleteAccount, exitDemoMode, refreshSharedState } = useApp();
  const [since, setSince] = useState<string | null>(null);
  const [next, setNext] = useState<string | null>(null);
  React.useEffect(() => {
    void AsyncStorage.multiGet(['lunara_together_since_v1', 'lunara_next_together_v1']).then((rows) => {
      setSince(rows[0][1]);
      setNext(rows[1][1]);
    });
  }, []);
  const nights = entries.filter((entry) => entry.submitted && entry.partnerSubmitted).length;
  const partner = couple?.partnerName || 'your partner';
  const active = 0;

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

  const leave = () => {
    Alert.alert(
      `Leave ${partner}?`,
      "You'll each keep your own memories. If you pay for Plus, it stays with you, and it can cover a new partner after 7 days.",
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                const { error } = await supabase.rpc('unpair_couple');
                if (error) throw new Error(error.message);
                await refreshSharedState();
                haptic.success();
                router.replace('/(onboarding)/invite');
              } catch (error) {
                haptic.error();
                Alert.alert('Could not leave', error instanceof Error ? error.message : 'Try again.');
              }
            })();
          },
        },
      ],
    );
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
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <Text style={[type.title1, { color: colors.text }]} maxFontSizeMultiplier={1.3}>
        {user?.name || 'You'} and {partner}
      </Text>
      <Text style={[type.callout, { color: colors.text2, marginTop: space.s2 }]} maxFontSizeMultiplier={maxFontScale}>
        {since ? `Together since ${since}. ` : ''}{nights} nights together
      </Text>
      <View style={{ marginTop: space.s6 }}>
        <Text style={[type.headline, { color: colors.text }]}>Next time together</Text>
        <Text style={[type.body, { color: colors.text2, marginTop: space.s2 }]} maxFontSizeMultiplier={maxFontScale}>
          {next ? `${next}` : "Seeing each other soon? Add the date and we'll count down."}
        </Text>
        {!next ? (
          <View style={{ marginTop: space.s3 }}>
            <PrimaryButton
              label="Add a date"
              onPress={() => {
                void AsyncStorage.setItem('lunara_next_together_v1', 'soon').then(() => setNext('soon'));
              }}
            />
          </View>
        ) : null}
      </View>
      <View style={{ marginTop: space.s8 }}>
        <Text style={[type.headline, { color: colors.text }]}>Promises</Text>
        <Text style={[type.callout, { color: colors.text2, marginTop: space.s1 }]}>Small things you'll do together.</Text>
        <Text style={[type.body, { color: colors.text2, marginTop: space.s3 }]}>No promises yet.</Text>
        <Text style={[type.callout, { color: colors.text2 }]}>Pick something small you'll both do, like a walk after dinner.</Text>
        <View style={{ marginTop: space.s3 }}>
          {canStartPromise(active, isPro(couple)) ? (
            <PrimaryButton label="Make a promise" onPress={() => router.push('/promises/new')} />
          ) : (
            <PrimaryButton label="See Plus" onPress={() => router.push('/(modals)/paywall')} />
          )}
        </View>
      </View>
      <SpringPressable onPress={() => router.push('/(modals)/paywall')} style={{ marginTop: space.s8 }} feedback="highlight">
        <Text style={[type.headline, { color: colors.text }]}>
          {isPro(couple) ? `Lunara Plus. Covers you and ${partner}` : 'Lunara Plus. Try it free for a week'}
        </Text>
      </SpringPressable>
      <View style={{ marginTop: space.s8, gap: space.s3 }}>
        <Text style={[type.headline, { color: colors.text }]}>Privacy and data</Text>
        <Text style={[type.callout, { color: colors.text2 }]}>A copy of every night, photo and voice note, yours to keep.</Text>
        <TextButton label="Export everything" onPress={() => void exportAll()} />
        <TextButton label="Privacy Policy" onPress={() => router.push('/(modals)/privacy')} />
        <TextButton label="Terms" onPress={() => router.push('/(modals)/terms')} />
        <TextButton label="Delete my account" onPress={removeAccount} />
        {couple && !couple.isDemoMode ? <TextButton label="Leave this couple" onPress={leave} /> : null}
        {couple?.isDemoMode ? (
          <TextButton
            label="Leave the practice night"
            onPress={() => {
              void exitDemoMode().then(() => router.replace('/(onboarding)/invite'));
            }}
          />
        ) : null}
        <TextButton
          label="Sign out"
          onPress={() => {
            void signOut().then(() => router.replace('/(onboarding)/welcome'));
          }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 72, paddingHorizontal: space.s5, paddingBottom: 140 },
});
