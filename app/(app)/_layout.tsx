import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { Redirect, Tabs } from 'expo-router';
import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';
import { SymbolView } from 'expo-symbols';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { haptic } from '@/lib/haptics';
import { useTheme } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { isPro } from '@/lib/entitlements';
import { hasStoreKey } from '@/lib/purchases';
import { onboardingResume, resolveGate } from '@/lib/accessGate';

function NativeTabLayout() {
  const { colors } = useTheme();
  return (
    <NativeTabs tintColor={colors.text} minimizeBehavior="onScrollDown">
      <NativeTabs.Trigger name="index">
        <Icon sf={{ default: 'moon.stars', selected: 'moon.stars.fill' }} />
        <Label>Tonight</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="us">
        <Icon sf={{ default: 'person.2', selected: 'person.2.fill' }} />
        <Label>Us</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="market">
        <Icon sf={{ default: 'bag', selected: 'bag.fill' }} />
        <Label>Market</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="fox">
        <Icon sf={{ default: 'pawprint', selected: 'pawprint.fill' }} />
        <Label>Fox</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="memories" hidden>
        <Label>Memories</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenListeners={{ tabPress: () => haptic.selection() }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.text3,
        tabBarStyle: {
          position: 'absolute',
          left: 20,
          right: 20,
          bottom: 16,
          height: 66,
          borderRadius: 33,
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: colors.line,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tonight',
          tabBarIcon: ({ color }) => <SymbolView name="moon.stars" tintColor={color} size={22} />,
        }}
      />
      <Tabs.Screen
        name="us"
        options={{
          title: 'Us',
          tabBarIcon: ({ color }) => <SymbolView name="person.2" tintColor={color} size={22} />,
        }}
      />
      <Tabs.Screen
        name="market"
        options={{
          title: 'Market',
          tabBarIcon: ({ color }) => <SymbolView name="bag" tintColor={color} size={22} />,
        }}
      />
      <Tabs.Screen
        name="fox"
        options={{
          title: 'Fox',
          tabBarIcon: ({ color }) => <SymbolView name="pawprint" tintColor={color} size={22} />,
        }}
      />
      <Tabs.Screen name="memories" options={{ href: null }} />
    </Tabs>
  );
}

function EntitlementGuard({ children }: { children: React.ReactNode }) {
  const {
    isLoading,
    onboardingComplete,
    sessionExpired,
    couple,
    purchasesReady,
    hasSession,
    isGuest,
    user,
    deviceEntitled,
    completeOnboarding,
  } = useApp();

  const destination = resolveGate({
    isLoading,
    sessionExpired,
    onboardingComplete,
    coupleEntitled: isPro(couple),
    purchasesReady,
    purchasesConfigurable: hasStoreKey(),
    isDev: __DEV__,
    isDemo: couple?.isDemoMode ?? false,
  });

  const resume = onboardingResume({
    hasSession,
    isAnonymous: isGuest,
    hasName: Boolean(user?.name?.trim()),
    hasCouple: Boolean(couple) && !(couple?.isDemoMode ?? false),
    deviceEntitled,
    purchasesReady,
  });
  const finishing = destination === 'onboarding' && resume === 'finish';
  useEffect(() => {
    if (finishing) completeOnboarding().catch(() => {});
  }, [finishing, completeOnboarding]);

  if (destination === 'loading') return null;
  if (destination === 'auth') return <Redirect href="/(onboarding)/auth" />;
  if (destination === 'onboarding') {
    if (resume === 'loading' || resume === 'finish') return null;
    if (resume === 'signIn') return <Redirect href={'/(onboarding)/auth?after=trial' as never} />;
    if (resume === 'profile') return <Redirect href="/(onboarding)/name" />;
    if (resume === 'pairing') return <Redirect href="/(onboarding)/invite" />;
    return <Redirect href="/(onboarding)/welcome" />;
  }
  if (destination === 'paywall') return <Redirect href={'/(modals)/paywall?gate=1' as never} />;
  return <>{children}</>;
}

export default function AppLayout() {
  return (
    <EntitlementGuard>
      {isLiquidGlassAvailable() ? <NativeTabLayout /> : <ClassicTabLayout />}
    </EntitlementGuard>
  );
}
