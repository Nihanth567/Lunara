import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PurchasesPackage } from 'react-native-purchases';
import { maxFontScale, type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { FoxClip } from '@/components/fox/FoxClip';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';
import { SpringPressable } from '@/components/SpringPressable';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/context/AppContext';
import {
  ABANDON_SEEN_KEY,
  FREE_LINE,
  PLUS_LINE,
  p3Title,
  paywallCta,
  renewalDisclosure,
  shouldShowAbandonOffer,
  trialTimelineRows,
  isDeclinePackage,
} from '@/lib/paywall';
import { defaultPackage, getCurrentOffering, purchase, restore } from '@/lib/purchases';
import { scheduleTrialEndingReminder } from '@/services/notifications';
import type { MoreOf } from '@/lib/questions';
import { Platform } from 'react-native';

export default function Paywall() {
  const { colors } = useTheme();
  const router = useRouter();
  const { couple, completeOnboarding } = useApp();
  const [moreOf, setMoreOf] = useState<MoreOf | null>(null);
  const [yearly, setYearly] = useState<PurchasesPackage | null>(null);
  const [weekly, setWeekly] = useState<PurchasesPackage | null>(null);
  const [decline, setDecline] = useState<PurchasesPackage | null>(null);
  const [plan, setPlan] = useState<'yearly' | 'weekly'>('yearly');
  const [other, setOther] = useState(false);
  const [offer, setOffer] = useState(false);
  const [seen, setSeen] = useState(true);

  useEffect(() => {
    void AsyncStorage.getItem('lunara_more_of_v1').then((value) => setMoreOf((value as MoreOf) || null));
    void AsyncStorage.getItem(ABANDON_SEEN_KEY).then((value) => setSeen(value === '1'));
    void getCurrentOffering().then((offering) => {
      const packages = offering?.availablePackages ?? [];
      setYearly(packages.find((item) => item.packageType === 'ANNUAL' && !isDeclinePackage(item.identifier)) ?? defaultPackage(packages));
      setWeekly(packages.find((item) => item.packageType === 'WEEKLY') ?? null);
      setDecline(packages.find((item) => isDeclinePackage(item.identifier)) ?? null);
    }).catch(() => {});
  }, []);

  const partner = couple?.partnerName || 'your partner';
  const price = plan === 'weekly' ? weekly?.product.priceString ?? '$2.99' : yearly?.product.priceString ?? '$29.99';
  const rows = trialTimelineRows({ start: new Date(), partner, plusLine: PLUS_LINE });

  const finish = async () => {
    await completeOnboarding().catch(() => {});
    router.replace('/(app)');
  };

  const buy = async (pkg: PurchasesPackage | null) => {
    if (!pkg) {
      Alert.alert("Plans aren't loading right now.", 'Try again in a moment.');
      return;
    }
    try {
      const ok = await purchase(pkg);
      if (ok) {
        haptic.success();
        const ends = new Date();
        ends.setDate(ends.getDate() + 7);
        await scheduleTrialEndingReminder(ends);
        await finish();
      }
    } catch (error) {
      const cancelled = Boolean(error && typeof error === 'object' && 'userCancelled' in error && (error as { userCancelled?: boolean }).userCancelled);
      if (cancelled && shouldShowAbandonOffer(seen)) {
        setOffer(true);
        return;
      }
      haptic.error();
      Alert.alert("The App Store couldn't finish that.", "You haven't been charged.");
    }
  };

  const dismissOffer = async () => {
    setOffer(false);
    setSeen(true);
    await AsyncStorage.setItem(ABANDON_SEEN_KEY, '1');
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <View style={styles.fox}>
        <FoxClip pose="sleepy" height={220} />
      </View>
      <Text style={[type.title1, { color: colors.text }]} maxFontSizeMultiplier={1.3}>{p3Title(moreOf)}</Text>
      <Text style={[type.body, { color: colors.text2 }]} maxFontSizeMultiplier={maxFontScale}>Nothing due today. One plan covers both of you.</Text>
      <View style={{ gap: space.s4 }}>
        {rows.map((row, index) => (
          <View key={row.id} style={styles.node}>
            <View style={[styles.dot, { backgroundColor: index === 0 ? colors.primary : colors.surface2, borderColor: colors.line }]} />
            <View style={{ flex: 1 }}>
              <Text style={[type.headline, { color: colors.text }]}>{index === 0 ? 'Today' : index === 1 ? 'Day 5 reminder' : 'Day 7'}</Text>
              <Text style={[type.callout, { color: colors.text2 }]}>
                {index === 2 ? `${price} a year, per couple. ${row.body}` : row.body}
              </Text>
            </View>
          </View>
        ))}
      </View>
      {other && weekly ? (
        <TextButton label={`Weekly, ${weekly.product.priceString} a week, no free trial`} onPress={() => setPlan('weekly')} />
      ) : (
        <TextButton label="Other plans" onPress={() => setOther(true)} />
      )}
      <PrimaryButton
        label={paywallCta({ plan, trialEligible: plan === 'yearly', price })}
        onPress={() => void buy(plan === 'weekly' ? weekly : yearly)}
      />
      <SpringPressable
        onPress={() => void finish()}
        accessibilityLabel="Not now"
        style={[styles.equal, { borderColor: colors.primary }]}
      >
        <Text style={[type.headline, { color: colors.text, textAlign: 'center' }]}>Not now</Text>
      </SpringPressable>
      <Text style={[type.footnote, { color: colors.text2 }]}>
        {renewalDisclosure({
          priceString: price,
          periodNoun: plan === 'weekly' ? 'week' : 'year',
          trialPhrase: plan === 'yearly' ? '7 days free' : null,
          platform: Platform.OS === 'android' ? 'android' : 'ios',
        })}
      </Text>
      <Text style={[type.footnote, { color: colors.text2 }]}>{FREE_LINE}</Text>
      <TextButton label="Restore" onPress={() => void restore().then((ok) => { if (ok) void finish(); else Alert.alert("We didn't find a Lunara purchase on this Apple ID."); })} />
      {offer ? (
        <View style={[styles.offer, { backgroundColor: colors.surface }]}>
          <Text style={[type.title1, { color: colors.text }]}>Your first year for $19.99.</Text>
          <Text style={[type.body, { color: colors.text2 }]}>For both of you. Then $29.99 a year. We'll only show this once.</Text>
          <PrimaryButton label="Get the first year for $19.99" onPress={() => void buy(decline)} />
          <TextButton label="No thanks" onPress={() => void dismissOffer()} />
          <Text style={[type.footnote, { color: colors.text2 }]}>$19.99 for the first year, then $29.99 per year. Renews automatically until cancelled.</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.s5, paddingTop: 48, gap: space.s4, paddingBottom: 80 },
  fox: { borderRadius: 28, overflow: 'hidden', backgroundColor: '#2A1043' },
  node: { flexDirection: 'row', gap: space.s3, alignItems: 'flex-start' },
  dot: { width: 14, height: 14, borderRadius: 7, marginTop: 4, borderWidth: 1 },
  equal: { minHeight: 56, borderRadius: 999, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  offer: { borderRadius: 24, padding: space.s5, gap: space.s3 },
});
