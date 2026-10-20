import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StarField } from '@/components/StarField';
import { LunaraButton } from '@/components/LunaraButton';
import { ThinkingOrb } from '@/components/ThinkingOrb';
import { SpringPressable } from '@/components/SpringPressable';
import { useApp } from '@/context/AppContext';
import { radius } from '@/constants/tokens';
import { palette } from '@/constants/colors';
import {
  isWellFormedInviteCode,
  normalizeInviteCode,
} from '@/lib/inviteLinks';

/**
 * `lunara://join/ABC123` — the link a partner shares from the pairing screen.
 *
 * No route answered to it, so the single most important link Lunara sends
 * anyone opened the app straight onto the not-found screen.
 *
 * This screen holds no pairing logic of its own — the pairing screen already
 * knows how to redeem a code, and duplicating that would give the app two ways
 * to join a couple that could drift apart. All this does is work out *where*
 * the tap should land, which depends entirely on who is holding the phone:
 *
 *   no couple              → pairing, join form, code already filled in —
 *                            signed out, that form also asks for a name and
 *                            makes a guest account; no Apple or Google
 *   already paired         → a warm "you're already here", not a failed join
 *   malformed code         → a warm way to type it by hand
 *
 * The one case that *can't* be settled here is a code that is well-formed but
 * unknown or expired — only the server knows that, so it is answered where it
 * is redeemed, inline on the pairing screen.
 */
type Outcome = 'working' | 'malformed' | 'already-paired';

export default function JoinDeepLink() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const { isLoading, couple } = useApp();
  const [outcome, setOutcome] = useState<Outcome>('working');

  const normalized = normalizeInviteCode(code);

  useEffect(() => {
    if (isLoading) return;
    let cancelled = false;

    (async () => {
      if (!isWellFormedInviteCode(normalized)) {
        if (!cancelled) setOutcome('malformed');
        return;
      }

      // A re-tap of an old message by someone who already paired. Not an error
      // and not worth a redirect they didn't ask for.
      if (couple) {
        if (!cancelled) setOutcome('already-paired');
        return;
      }

      // Signed in or not, the join form is where this lands: a partner joining
      // with a code gives a name there instead of signing in.
      if (cancelled) return;
      router.replace(`/(onboarding)/pairing?code=${encodeURIComponent(normalized)}` as never);
    })();

    return () => { cancelled = true; };
  }, [couple, isLoading, normalized, router]);

  if (outcome === 'working') {
    return (
      <View style={styles.loading}>
        {/* "Connecting" — a constellation wiring itself together — is a
            near-literal match for what this screen is actually doing:
            resolving one partner's invite into a shared couple. */}
        <ThinkingOrb
          state="connecting"
          size={64}
          theme="dark"
          accessibilityLabel="Joining your partner"
        />
      </View>
    );
  }

  const malformed = outcome === 'malformed';

  return (
    <LinearGradient
      colors={[palette.ink[0], palette.ink[1], palette.ink[2], palette.ink[1], palette.ink[0]]}
      locations={[0, 0.3, 0.55, 0.8, 1]}
      style={styles.container}
    >
      <StarField />
      <View
        style={[
          styles.content,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 },
        ]}
      >
        <View style={styles.icon}>
          <Ionicons
            name={malformed ? 'moon-outline' : 'heart-outline'}
            size={26}
            color={malformed ? palette.content[1] : palette.accent.glow}
          />
        </View>

        <Text style={styles.title}>
          {malformed ? 'That link didn’t carry a code' : 'You’re already here'}
        </Text>
        <Text style={styles.body}>
          {malformed
            ? 'Invite links sometimes get clipped on their way through a message. Nothing is lost — ask your partner for the six-character code and type it in.'
            : 'You and your partner are already connected, so there’s nothing to join. Tonight’s three are waiting whenever you are.'}
        </Text>

        <View style={styles.actions}>
          <LunaraButton
            title={malformed ? 'Enter the code' : 'Go to tonight'}
            onPress={() =>
              router.replace((malformed ? '/(onboarding)/pairing' : '/(app)/') as never)
            }
          />
          {malformed && (
            <SpringPressable
              style={styles.secondary}
              feedback="highlight"
              onPress={() => router.replace('/(app)/' as never)}
            >
              <Text style={styles.secondaryText}>Not now</Text>
            </SpringPressable>
          )}
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: palette.ink[0], alignItems: 'center', justifyContent: 'center' },
  container: { flex: 1 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 14 },
  icon: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(247, 241, 232,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(247, 241, 232,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    fontFamily: 'Nunito_800ExtraBold',
    color: palette.content[0],
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  body: {
    fontSize: 14,
    fontFamily: 'Nunito_400Regular',
    color: palette.content[1],
    textAlign: 'center',
    lineHeight: 21,
  },
  actions: { alignSelf: 'stretch', marginTop: 14, gap: 4 },
  secondary: { alignItems: 'center', paddingVertical: 12 },
  secondaryText: { fontSize: 14, fontFamily: 'Nunito_600SemiBold', color: palette.content[1] },
});
