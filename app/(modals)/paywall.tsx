import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, Linking, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { PACKAGE_TYPE, type PurchasesPackage } from 'react-native-purchases';
import { StarField } from '@/components/StarField';
import { LunaraButton } from '@/components/LunaraButton';
import { CoupleCompanion } from '@/components/CoupleCompanion';
import { ScreenLoading } from '@/components/ScreenLoading';
import { SpringPressable } from '@/components/SpringPressable';
import {
  defaultPackage,
  getCurrentOffering,
  isPurchasesConfigured,
  orderPackages,
  purchase,
  restore,
} from '@/lib/purchases';
import { PREMIUM_FEATURES, coupleCoverageSummary } from '@/lib/entitlements';
import { trialDays, trialLength, yearlySavingsPercent } from '@/lib/pricing';
import {
  paywallCta,
  paywallSteps,
  planCard,
  purchaseGate,
  renewalDisclosure,
  isDeclinePackage,
  resolvePaywallExperiment,
  resolvePaywallVariant,
  trialTimeline,
  type PaywallStep,
  type PaywallVariant,
} from '@/lib/paywall';
import { useApp } from '@/context/AppContext';
import { useOnboardingFunnel } from '@/hooks/useOnboardingFunnel';
import { planFraming } from '@/lib/onboardingQuiz';
import { track } from '@/lib/analytics';
import { haptic } from '@/lib/haptics';
import { maybeAskForNotifications, TRIAL_REMINDER_LEAD_DAYS } from '@/services/notifications';
import { hitSlopFor, pressScale, radius, space, duration } from '@/constants/tokens';
import { gradients, palette, tint } from '@/constants/colors';
import { type as text } from '@/constants/typography';

const APPLE_EULA_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

function storePlatform(): 'ios' | 'android' | 'web' {
  if (Platform.OS === 'ios') return 'ios';
  if (Platform.OS === 'android') return 'android';
  return 'web';
}

function trialPhrase(pkg: PurchasesPackage): string | null {
  const intro = pkg.product.introPrice;
  if (!intro || intro.price !== 0) return null;
  const length = trialLength(intro.periodUnit, intro.periodNumberOfUnits);
  return length ? `${length} free trial` : null;
}

function trialDaysOf(pkg: PurchasesPackage | null): number | undefined {
  const intro = pkg?.product.introPrice;
  if (!intro || intro.price !== 0) return undefined;
  return trialDays(intro.periodUnit, intro.periodNumberOfUnits) ?? undefined;
}

function periodNoun(pkg: PurchasesPackage): string {
  if (pkg.packageType === PACKAGE_TYPE.ANNUAL) return 'year';
  if (pkg.packageType === PACKAGE_TYPE.MONTHLY) return 'month';
  if (pkg.packageType === PACKAGE_TYPE.WEEKLY) return 'week';
  return 'period';
}

function planLabel(pkg: PurchasesPackage | null): string {
  if (!pkg) return 'none';
  if (pkg.packageType === PACKAGE_TYPE.WEEKLY) return 'weekly';
  if (pkg.packageType === PACKAGE_TYPE.ANNUAL) return 'annual';
  if (pkg.packageType === PACKAGE_TYPE.MONTHLY) return 'monthly';
  return 'other';
}

function billedAmount(pkg: PurchasesPackage): string {
  if (pkg.packageType === PACKAGE_TYPE.ANNUAL) return `${pkg.product.priceString}/year`;
  if (pkg.packageType === PACKAGE_TYPE.WEEKLY) return `${pkg.product.priceString}/week`;
  return pkg.product.priceString;
}

export default function PaywallScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const { source, gate } = useLocalSearchParams<{ source?: string; gate?: string }>();
  const fromOnboarding = source === 'onboarding';
  const isGate = gate === '1';
  const { refreshSharedState, refreshEntitlement, canPurchase, couple, signOut, notificationSettings, setNotificationSettings } =
    useApp();
  const { answers } = useOnboardingFunnel();
  const streak = couple?.currentStreak ?? 0;
  const hasHistory = (couple?.longestStreak ?? 0) > 0;
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [selected, setSelected] = useState<PurchasesPackage | null>(null);
  const [variant, setVariant] = useState<PaywallVariant>('steps');
  const [stepIndex, setStepIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [declineOffer, setDeclineOffer] = useState(true);
  const [declineOpen, setDeclineOpen] = useState(false);

  const declinePkg = packages.find(
    (pkg) => isDeclinePackage(pkg.identifier) || isDeclinePackage(pkg.product.identifier),
  );

  const dismiss = () => {
    if (isGate) {
      track('paywall_dismiss_blocked', { plan: planLabel(selected), paired: canPurchase, variant });
      return;
    }
    router.back();
  };

  const notNow = async () => {
    if (declineOffer && declinePkg && !declineOpen) {
      const seen = await AsyncStorage.getItem('lunara_decline_offer_v1');
      if (!seen) {
        await AsyncStorage.setItem('lunara_decline_offer_v1', '1');
        setSelected(declinePkg);
        setDeclineOpen(true);
        return;
      }
    }
    dismiss();
  };

  const afterUnlock = () => {
    if (fromOnboarding) router.replace('/(onboarding)/auth?after=trial' as never);
    else if (isGate) router.replace('/(app)/' as never);
    else dismiss();
  };

  const loadOffering = async () => {
    if (!isPurchasesConfigured()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadFailed(false);
    try {
      const offering = await getCurrentOffering();
      const available = offering?.availablePackages ?? [];
      setPackages(available);
      setSelected(defaultPackage(available));
      const experiment = resolvePaywallExperiment({
        offeringMetadata: offering?.metadata ?? null,
        remoteFlag: process.env.EXPO_PUBLIC_PAYWALL_VARIANT ?? null,
      });
      setVariant(experiment.variant);
      setDeclineOffer(experiment.declineOffer);
      if (orderPackages(available).length === 0 && !__DEV__) setLoadFailed(true);
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOffering();
  }, []);

  const orderedPackages = useMemo(() => orderPackages(packages), [packages]);
  const weeklyPkg = orderedPackages.find((pkg) => pkg.packageType === PACKAGE_TYPE.WEEKLY);
  const yearlyPkg = orderedPackages.find((pkg) => pkg.packageType === PACKAGE_TYPE.ANNUAL);
  const yearlySaving =
    weeklyPkg && yearlyPkg ? yearlySavingsPercent(weeklyPkg.product.price, yearlyPkg.product.price) : null;
  const selectedTrial = selected ? trialPhrase(selected) : null;
  const selectedTrialDays = trialDaysOf(selected);
  const trialEligible = (selectedTrialDays ?? 0) > 0;
  const steps = paywallSteps(variant, trialEligible);
  const step: PaywallStep | 'all' = variant === 'simple' ? 'all' : steps[Math.min(stepIndex, steps.length - 1)];
  const gateState = purchaseGate({ canPurchase });
  const ctaTitle = paywallCta({
    trialLabel: selectedTrial,
    billed: selected ? billedAmount(selected) : null,
  });
  const disclosure = selected
    ? renewalDisclosure({
        priceString: selected.product.priceString,
        periodNoun: periodNoun(selected),
        trialPhrase: selectedTrial,
        platform: storePlatform(),
      })
    : 'One subscription covers both of you.';
  const timeline =
    selected && trialEligible
      ? trialTimeline({
          trialDays: selectedTrialDays ?? 0,
          billedPrice: billedAmount(selected),
          reminderLeadDays: TRIAL_REMINDER_LEAD_DAYS,
          remindersOn: notificationSettings.enabled,
        })
      : null;

  useEffect(() => {
    if (stepIndex > steps.length - 1) setStepIndex(0);
  }, [stepIndex, steps.length]);

  useEffect(() => {
    track('paywall_view', {
      source: fromOnboarding ? 'onboarding' : isGate ? 'gate' : 'modal',
      paired: canPurchase,
      variant,
    });
  }, [isGate, fromOnboarding, canPurchase, variant]);

  const enableReminder = () => {
    void maybeAskForNotifications(async () => {
      await setNotificationSettings({ ...notificationSettings, enabled: true });
    });
  };

  const handlePurchase = async () => {
    if (!selected || purchasing) return;
    if (!canPurchase) {
      Alert.alert('Pair with your partner first', gateState.notice ?? 'Pro covers both of you.');
      return;
    }
    track(selected.packageType === PACKAGE_TYPE.ANNUAL ? 'paywall_cta_yearly' : 'paywall_cta_weekly_trial', {
      plan: planLabel(selected),
      trialDays: trialDaysOf(selected),
      source: isGate ? 'gate' : 'modal',
      variant,
    });
    setPurchasing(true);
    try {
      const entitled = await purchase(selected);
      if (entitled) {
        const inTrial = (trialDaysOf(selected) ?? 0) > 0;
        track(inTrial ? 'trial_started' : 'purchase_completed', {
          plan: planLabel(selected),
          trialDays: trialDaysOf(selected),
          variant,
        });
        haptic.success();
        await refreshEntitlement().catch(() => {});
        await refreshSharedState().catch(() => {});
        track('couple_premium_granted', { plan: planLabel(selected), paired: canPurchase, variant });
        afterUnlock();
      } else {
        haptic.error();
        Alert.alert(
          'Almost there',
          'The store completed your purchase but hasn’t confirmed it yet. Give it a moment, then tap Restore Purchases.',
        );
      }
    } catch (error: unknown) {
      const err = error as { userCancelled?: boolean; message?: string };
      if (!err?.userCancelled) {
        haptic.error();
        Alert.alert('That didn’t go through', `${err?.message ?? 'The store didn’t complete the purchase.'} Try again whenever you’re ready.`);
      }
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    if (purchasing) return;
    setPurchasing(true);
    try {
      const entitled = await restore();
      if (entitled) {
        await refreshEntitlement().catch(() => {});
        await refreshSharedState().catch(() => {});
        track('restore_completed', { source: fromOnboarding ? 'onboarding' : isGate ? 'gate' : 'modal', variant });
        haptic.success();
        afterUnlock();
      } else {
        haptic.error();
        Alert.alert('No active subscription found', 'Restore looked for a previous purchase on this account but did not find one.');
      }
    } catch (error: unknown) {
      haptic.error();
      const err = error as { message?: string };
      Alert.alert('Could not restore purchases', err?.message ?? 'Please try again.');
    } finally {
      setPurchasing(false);
    }
  };

  const showValue = step === 'all' || step === 'value';
  const showTimeline = (step === 'all' || step === 'timeline') && timeline;
  const showPlans = step === 'all' || step === 'plans';

  return (
    <LinearGradient colors={gradients.warm} locations={gradients.warmLocations} style={styles.container}>
      <Stack.Screen options={{ gestureEnabled: !isGate }} />
      <StarField />
      {!isGate && (
        <SpringPressable
          style={[styles.closeButton, { top: insets.top + 12 }]}
          onPress={dismiss}
          hitSlop={hitSlopFor(40)}
          scaleTo={pressScale.icon}
          accessibilityLabel="Close"
        >
          <Ionicons name="close" size={22} color={palette.content[1]} />
        </SpringPressable>
      )}
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {variant === 'steps' && steps.length > 1 && (
          <View style={styles.dots} accessibilityLabel={`Step ${stepIndex + 1} of ${steps.length}`}>
            {steps.map((name, index) => (
              <View key={name} style={[styles.dot, index === stepIndex && styles.dotOn]} />
            ))}
          </View>
        )}

        {showValue && (
          <View style={styles.header}>
            <CoupleCompanion state="glowing" streak={streak} size="lg" />
            <Text style={styles.brand} accessibilityRole="header">Lunara+</Text>
            <Text style={styles.title}>{hasHistory ? 'Keep your nights together' : 'Feel closer, a few minutes a night'}</Text>
            <Text style={styles.lede}>{planFraming(answers)}</Text>
            <Text style={styles.lede}>One of you unlocks Lunara for both.{selectedTrialDays ? ` Free for ${selectedTrialDays} days.` : ''}</Text>
            <View style={styles.features}>
              {PREMIUM_FEATURES.map((feature, index) => (
                <Animated.View
                  key={feature.text}
                  entering={reduceMotion ? undefined : FadeInDown.delay(index * 70).duration(duration.base)}
                  style={styles.featureRow}
                >
                  <View style={styles.featureIcon}>
                    <Ionicons name={feature.icon as 'moon-outline'} size={16} color={palette.accent.glow} />
                  </View>
                  <Text style={styles.featureText}>{feature.text}</Text>
                </Animated.View>
              ))}
            </View>
            <Text style={styles.coverage}>{coupleCoverageSummary()}</Text>
          </View>
        )}

        {showTimeline && timeline && (
          <View style={styles.timeline}>
            {timeline.map((node, index) => (
              <Animated.View
                key={node.id}
                entering={reduceMotion ? undefined : FadeInDown.delay(index * 90).duration(duration.base)}
                style={styles.node}
              >
                <View style={styles.nodeMark} />
                <View style={styles.nodeCopy}>
                  <Text style={styles.nodeLabel}>{node.label}</Text>
                  <Text style={styles.nodeTitle}>{node.title}</Text>
                  <Text style={styles.nodeBody}>{node.body}</Text>
                </View>
              </Animated.View>
            ))}
            {!notificationSettings.enabled && (
              <SpringPressable onPress={enableReminder} style={styles.remind} haptic="selection">
                <Ionicons name="notifications-outline" size={16} color={palette.accent.glow} />
                <Text style={styles.remindText}>Remind me before it ends</Text>
              </SpringPressable>
            )}
          </View>
        )}

        {showPlans && (
          <View style={styles.plans}>
            {loading ? (
              <ScreenLoading fullScreen={false} accessibilityLabel="Loading Lunara+" />
            ) : !canPurchase ? (
              <Text style={styles.notice}>{gateState.notice}</Text>
            ) : loadFailed ? (
              <View style={styles.loadFailed}>
                <Text style={styles.notice}>The plans didn’t load — the connection may have dropped.</Text>
                <SpringPressable onPress={() => void loadOffering()} style={styles.retryBtn}>
                  <Text style={styles.retryText}>Try again</Text>
                </SpringPressable>
              </View>
            ) : orderedPackages.length === 0 ? (
              <Text style={styles.notice}>
                Subscription plans aren’t configured yet. Add products in RevenueCat and they’ll appear here.
              </Text>
            ) : (
              orderedPackages.map((pkg) => {
                const model = planCard({
                  packageType: pkg.packageType,
                  priceString: pkg.product.priceString,
                  perWeekString: pkg.packageType === PACKAGE_TYPE.ANNUAL ? pkg.product.pricePerWeekString : null,
                  trialLabel: trialPhrase(pkg),
                  yearlySaving: pkg.packageType === PACKAGE_TYPE.ANNUAL ? yearlySaving : null,
                });
                const isSelected = selected?.identifier === pkg.identifier;
                return (
                  <SpringPressable
                    key={pkg.identifier}
                    style={[styles.packageOption, isSelected && styles.packageOptionSelected]}
                    scaleTo={pressScale.card}
                    haptic="selection"
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setSelected(pkg)}
                  >
                    {model.badge ? (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{model.badge}</Text>
                      </View>
                    ) : null}
                    <View style={styles.packageRow}>
                      <View style={styles.packageCopy}>
                        <Text style={styles.packageTitle}>{model.title}</Text>
                        <Text style={styles.billed}>{model.billed}</Text>
                        <Text style={styles.detail}>{model.detail}</Text>
                      </View>
                      <View style={[styles.radio, isSelected && styles.radioSelected]}>
                        {isSelected && <View style={styles.radioDot} />}
                      </View>
                    </View>
                  </SpringPressable>
                );
              })
            )}
            <Text style={styles.disclosure}>{disclosure}</Text>
          </View>
        )}

        <View style={styles.footer}>
          {showPlans ? (
            <LunaraButton title={ctaTitle} onPress={handlePurchase} loading={purchasing} disabled={!selected || !canPurchase} />
          ) : (
            <LunaraButton
              title="Continue"
              onPress={() => setStepIndex((index) => Math.min(index + 1, steps.length - 1))}
            />
          )}
          {showPlans && selectedTrial ? (
            <Text style={styles.trialSafety}>
              No payment due now. Cancel anytime in your App Store or Google Play subscription settings.
              {notificationSettings.enabled ? ' We’ll remind you before your trial ends.' : ''}
            </Text>
          ) : null}
          {variant === 'steps' && stepIndex > 0 && (
            <SpringPressable onPress={() => setStepIndex((index) => index - 1)} feedback="highlight" haptic="none" style={styles.freeBtn}>
              <Text style={styles.freeText}>Back</Text>
            </SpringPressable>
          )}
          {declineOpen && declinePkg ? (
            <View style={styles.packageOption}>
              <Text style={styles.packageTitle}>First year, if you’d rather</Text>
              <Text style={styles.billed}>{declinePkg.product.priceString} for the first year</Text>
              <Text style={styles.detail}>Pay up front. One plan covers both of you. Then it renews at the regular yearly price.</Text>
            </View>
          ) : null}
          {fromOnboarding ? (
            <SpringPressable feedback="highlight" haptic="none" onPress={() => router.push('/(onboarding)/auth' as never)} disabled={purchasing} style={styles.freeBtn}>
              <Text style={styles.freeText}>Already have an account? Sign in</Text>
            </SpringPressable>
          ) : !isGate ? (
            <SpringPressable onPress={() => void notNow()} disabled={purchasing} feedback="highlight" haptic="none" style={styles.freeBtn}>
              <Text style={styles.freeText}>{declineOpen ? 'No thanks' : 'Not now'}</Text>
            </SpringPressable>
          ) : (
            <SpringPressable
              feedback="highlight"
              haptic="none"
              onPress={() => {
                Alert.alert('Use a different account?', 'This signs you out of Lunara on this device. Nothing you have written is deleted.', [
                  { text: 'Stay', style: 'cancel' },
                  {
                    text: 'Sign out',
                    style: 'destructive',
                    onPress: () => {
                      signOut()
                        .then(() => router.replace('/(onboarding)/welcome'))
                        .catch(() => {
                          haptic.error();
                          Alert.alert('Couldn’t sign out', 'Check your connection and try once more.');
                        });
                    },
                  },
                ]);
              }}
              disabled={purchasing}
              style={styles.freeBtn}
            >
              <Text style={styles.freeText}>Use a different account</Text>
            </SpringPressable>
          )}
          <SpringPressable onPress={handleRestore} disabled={purchasing} feedback="highlight" style={styles.restoreBtn}>
            <Text style={styles.restoreText}>Restore purchases</Text>
          </SpringPressable>
          <View style={styles.legalRow}>
            <SpringPressable onPress={() => router.push('/(modals)/terms')} feedback="highlight" haptic="none" accessibilityRole="link" hitSlop={12}>
              <Text style={styles.legalText}>Terms</Text>
            </SpringPressable>
            <Text style={styles.legalDivider}>·</Text>
            <SpringPressable onPress={() => void Linking.openURL(APPLE_EULA_URL).catch(() => {})} feedback="highlight" haptic="none" accessibilityRole="link" hitSlop={12}>
              <Text style={styles.legalText}>EULA</Text>
            </SpringPressable>
            <Text style={styles.legalDivider}>·</Text>
            <SpringPressable onPress={() => router.push('/(modals)/privacy')} feedback="highlight" haptic="none" accessibilityRole="link" hitSlop={12}>
              <Text style={styles.legalText}>Privacy Policy</Text>
            </SpringPressable>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  closeButton: {
    position: 'absolute',
    right: space.xl,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: tint.cream(0.08),
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { paddingHorizontal: space.xl, gap: space.lg },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: radius.full, backgroundColor: tint.cream(0.2) },
  dotOn: { backgroundColor: palette.accent.glow, width: 18 },
  header: { alignItems: 'center', gap: space.sm },
  brand: { ...text.overline, color: palette.accent.moon, textAlign: 'center' },
  title: { ...text.hero, fontSize: 34, color: palette.content[0], textAlign: 'center' },
  lede: { ...text.body, color: palette.content[1], textAlign: 'center' },
  features: { alignSelf: 'stretch', gap: 14, marginTop: space.md },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureIcon: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: tint.glow(0.12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: { ...text.callout, color: palette.content[1], flex: 1 },
  coverage: { ...text.caption, color: palette.content[2], textAlign: 'center' },
  timeline: { gap: space.md },
  node: { flexDirection: 'row', gap: space.md },
  nodeMark: { width: 10, height: 10, borderRadius: radius.full, backgroundColor: palette.accent.glow, marginTop: 6 },
  nodeCopy: { flex: 1, gap: 2 },
  nodeLabel: { ...text.overline, color: palette.accent.glow },
  nodeTitle: { ...text.heading, fontSize: 18, color: palette.content[0] },
  nodeBody: { ...text.callout, color: palette.content[1] },
  remind: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    alignSelf: 'flex-start',
    minHeight: 44,
    paddingHorizontal: space.lg,
    borderRadius: radius.full,
    backgroundColor: tint.glow(0.12),
  },
  remindText: { ...text.label, color: palette.accent.glow },
  plans: { gap: space.md },
  notice: { ...text.callout, color: palette.content[1], textAlign: 'center' },
  loadFailed: { alignItems: 'center', gap: space.md },
  retryBtn: {
    minHeight: 44,
    paddingHorizontal: space.xl,
    borderRadius: radius.full,
    justifyContent: 'center',
    backgroundColor: tint.glow(0.12),
  },
  retryText: { ...text.label, color: palette.accent.glow },
  packageOption: {
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    padding: space.lg,
    borderWidth: 1,
    borderColor: tint.cream(0.08),
    backgroundColor: palette.ink[2],
    gap: space.sm,
  },
  packageOptionSelected: {
    borderColor: tint.glow(0.55),
    backgroundColor: tint.glow(0.08),
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: tint.glow(0.16),
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: { ...text.caption, color: palette.accent.glow },
  packageRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  packageCopy: { flex: 1, gap: 2 },
  packageTitle: { ...text.callout, color: palette.content[1] },
  billed: { ...text.heading, color: palette.content[0] },
  detail: { ...text.caption, color: palette.content[2] },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: tint.cream(0.25),
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: { borderColor: palette.accent.glow },
  radioDot: { width: 11, height: 11, borderRadius: radius.full, backgroundColor: palette.accent.glow },
  disclosure: { ...text.caption, color: palette.content[2], textAlign: 'center' },
  footer: { gap: 4 },
  trialSafety: { ...text.caption, color: palette.content[1], textAlign: 'center' },
  freeBtn: { alignItems: 'center', paddingVertical: 10 },
  freeText: { ...text.callout, color: palette.content[1] },
  restoreBtn: { alignItems: 'center', paddingVertical: 4 },
  restoreText: { ...text.callout, color: palette.content[1] },
  legalRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  legalText: { ...text.caption, color: palette.content[2], textDecorationLine: 'underline' },
  legalDivider: { ...text.caption, color: palette.ink[4] },
});
