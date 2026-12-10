import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { maxFontScale, type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';
import { SpringPressable } from '@/components/SpringPressable';
import { useApp } from '@/context/AppContext';
import { isPro } from '@/lib/entitlements';
import { canStartPromise } from '@/lib/promises';
import { useMarket } from '@/hooks/useMarket';

export default function UsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { user, couple, entries } = useApp();
  const market = useMarket();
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
      <SpringPressable onPress={() => router.push('/(app)/memories')} style={{ marginTop: space.s8 }} feedback="highlight">
        <Text style={[type.headline, { color: colors.text }]}>Memories</Text>
        <Text style={[type.callout, { color: colors.text2 }]}>The nights you kept</Text>
      </SpringPressable>
      <SpringPressable onPress={() => router.push('/(app)/market')} style={{ marginTop: space.s4 }} feedback="highlight">
        <Text style={[type.headline, { color: colors.text }]}>Moon Market</Text>
        <Text style={[type.callout, { color: colors.text2 }]}>{market.balance} stones, shared</Text>
      </SpringPressable>
      <SpringPressable onPress={() => router.push('/(modals)/paywall')} style={{ marginTop: space.s4 }} feedback="highlight">
        <Text style={[type.headline, { color: colors.text }]}>
          {isPro(couple) ? `Lunara Plus. Covers you and ${partner}` : 'Lunara Plus. Try it free for a week'}
        </Text>
      </SpringPressable>
      <View style={{ marginTop: space.s8, gap: space.s2 }}>
        <TextButton label="Question night" onPress={() => router.push('/settings/question')} />
        <TextButton label="Notifications" onPress={() => router.push('/settings/notifications')} />
        <TextButton label="Reminder time" onPress={() => router.push('/settings/reminder')} />
        <TextButton label="Appearance" onPress={() => router.push('/settings/appearance')} />
        <TextButton label="Sound and haptics" onPress={() => router.push('/settings/haptics')} />
        <TextButton label="Privacy and data" onPress={() => router.push('/settings/privacy')} />
        <TextButton label="Couple" onPress={() => router.push('/settings/couple')} />
        <TextButton label="Help" onPress={() => router.push('/settings/help')} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 72, paddingHorizontal: space.s5, paddingBottom: 140 },
});
