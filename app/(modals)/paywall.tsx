import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PurchasesPackage } from 'react-native-purchases';
import { maxFontScale, type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';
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
  const [step, setStep] = useState<1 | 2 | 3>(1);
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
      <TextButton label="Close" onPress={() => void finish()} />
      {step === 1 ? (
        <View style={{ gap: space.s4 }}>
          <Text style={[type.title1, { color: colors.text }]} maxFontSizeMultiplier={1.3}>Try Lunara Plus free for a week.</Text>
          <Text style={[type.body, { color: colors.text2 }]} maxFontSizeMultiplier={maxFontScale}>One plan covers both of you.</Text>
          <Text style={[type.footnote, { color: colors.text2 }]}>No payment due now.</Text>
          <PrimaryButton label="Continue" onPress={() => setStep(2)} />
        </View>
      ) : null}
      {step === 2 ? (
        <View style={{ gap: space.s4 }}>
          <Text style={[type.title1, { color: colors.text }]} maxFontSizeMultiplier={1.3}>We'll remind you two days before your trial ends.</Text>
          <Text style={[type.body, { color: colors.text2 }]} maxFontSizeMultiplier={maxFontScale}>No surprises. If it's not for you, cancel in Settings and you won't be charged.</Text>
          <PrimaryButton label="Continue" onPress={() => setStep(3)} />
        </View>
      ) : null}
      {step === 3 ? (
        <View style={{ gap: space.s4 }}>
          <Text style={[type.title1, { color: colors.text }]} maxFontSizeMultiplier={1.3}>{p3Title(moreOf)}</Text>
          {rows.map((row) => (
            <View key={row.id}>
              <Text style={[type.headline, { color: colors.text }]}>{row.title}</Text>
              <Text style={[type.callout, { color: colors.text2 }]}>{row.body}</Text>
            </View>
          ))}
          <Text style={[type.headline, { color: colors.text }]}>Yearly</Text>
          <Text style={[type.title1, { color: colors.text }]}>{price} a year</Text>
          {other && weekly ? (
            <TextButton label={`Weekly, ${weekly.product.priceString} a week, no free trial`} onPress={() => setPlan('weekly')} />
          ) : (
            <TextButton label="Other plans" onPress={() => setOther(true)} />
          )}
          <PrimaryButton
            label={paywallCta({ plan, trialEligible: plan === 'yearly', price })}
            onPress={() => void buy(plan === 'weekly' ? weekly : yearly)}
          />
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
        </View>
      ) : null}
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
  content: { padding: space.s5, paddingTop: 64, gap: space.s5, paddingBottom: 80 },
  offer: { borderRadius: 24, padding: space.s5, gap: space.s3 },
});
