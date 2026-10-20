import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';
import { ScreenLoading } from '@/components/ScreenLoading';
import { isPro } from '@/lib/entitlements';
import { hasStoreKey } from '@/lib/purchases';
import { onboardingResume, resolveGate } from '@/lib/accessGate';

/**
 * The entry gate.
 *
 * ─── This screen is now the front door to a paid product ─────────────────────
 *
 * Lunara used to route straight into the app once this device had finished
 * onboarding once. There is no free full product any more: a couple with no
 * active subscription and no running trial does not reach the ritual, they
 * reach the paywall.
 *
 * The decision itself lives in `lib/accessGate.ts` — pure, total and tested —
 * because it depends on two asynchronous signals that settle at different
 * times, and the expensive version of getting it wrong is showing a paywall to
 * somebody who has already paid. This screen does nothing but route.
 *
 * ─── What survives from the old gate ─────────────────────────────────────────
 *
 * `onboardingComplete` is an AsyncStorage flag, which says only that this
 * device finished onboarding once — never that the account behind it is still
 * signed in. `sessionExpired` still outranks it, so an expired session asks for
 * a sign-in rather than rendering a fully-populated app where not one write can
 * land. Nothing anyone has written is lost on the way through either state.
 */
export default function Index() {
  const router = useRouter();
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

  // Where an unfinished onboarding picks up — worked out from what is true of
  // the device, not a remembered screen. Only consulted when the gate says
  // `onboarding`.
  const resume = onboardingResume({
    hasSession,
    isAnonymous: isGuest,
    hasName: Boolean(user?.name?.trim()),
    hasCouple: Boolean(couple) && !(couple?.isDemoMode ?? false),
    deviceEntitled,
    purchasesReady,
  });

  useEffect(() => {
    switch (destination) {
      case 'loading':
        return;
      case 'auth':
        router.replace('/(onboarding)/auth');
        return;
      case 'onboarding':
        switch (resume) {
          case 'loading':
            return;
          case 'welcome':
            router.replace('/(onboarding)/welcome');
            return;
          case 'signIn':
            router.replace('/(onboarding)/auth?after=trial' as never);
            return;
          case 'profile':
            router.replace('/(onboarding)/profile-setup');
            return;
          case 'pairing':
            router.replace('/(onboarding)/pairing');
            return;
          case 'finish':
            // Already in a couple — only the flag is missing. Setting it
            // re-runs the gate, which then routes to the app or the paywall.
            completeOnboarding().catch(() => router.replace('/(onboarding)/welcome'));
            return;
        }
        return;
      case 'paywall':
        // `gate=1` is what makes the paywall non-dismissible: there is nothing
        // behind it to go back to.
        router.replace('/(modals)/paywall?gate=1' as never);
        return;
      case 'app':
        router.replace('/(app)/' as never);
    }
  }, [destination, resume]);

  // The breathing orb, arriving only if the answer takes long enough to need
  // one — most cold starts resolve before it would have faded in.
  return <ScreenLoading accessibilityLabel="Loading Lunara" />;
}
