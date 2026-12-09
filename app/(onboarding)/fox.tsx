import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import {
  ChoiceCard,
  FUNNEL,
  OnboardingFrame,
  OnboardingHeading,
} from '@/components/OnboardingFrame';
import { CoupleCompanion } from '@/components/CoupleCompanion';
import { LunaraButton } from '@/components/LunaraButton';
import { SpringPressable } from '@/components/SpringPressable';
import { useOnboardingFunnel } from '@/hooks/useOnboardingFunnel';
import { NIGHT_FEELS } from '@/lib/onboardingQuiz';
import { palette } from '@/constants/colors';
import { duration, pressScale, space } from '@/constants/tokens';
import { type as text, maxFontScale } from '@/constants/typography';

/**
 * Meet your fox — the attachment beat, before anything is asked of anyone.
 *
 * The fox arrives settled and unlit, and lights up the first time it is
 * touched: the same change of state, and the same small lift of the head, that
 * it makes on the night both of you show up. So the first thing a person does
 * with it is the thing it exists for.
 *
 * It is not named here. A name would have to live somewhere both partners can
 * see it, which is a server field and a feature; a name that quietly vanished
 * after onboarding would be worse than none.
 *
 * The one optional choice — how nights should feel — can shape the setup
 * preview. Skipping it never blocks someone from getting to their first night.
 */
export default function FoxScreen() {
  const router = useRouter();
  const { nightFeel, setNightFeel } = useOnboardingFunnel();
  const [lit, setLit] = useState(false);
  const [foxName, setFoxName] = useState('');

  return (
    <OnboardingFrame
      step={FUNNEL.fox}
      footer={
        <LunaraButton
          title="Continue"
          onPress={() => {
            const name = foxName.trim();
            if (name) void AsyncStorage.setItem('lunara_fox_name_v1', name.slice(0, 24));
            router.push('/(onboarding)/building' as never);
          }}
        />
      }
    >
      <View style={styles.hero}>
        <SpringPressable
          onPress={() => setLit(true)}
          scaleTo={pressScale.card}
          accessibilityLabel={lit ? 'Your fox, glowing' : 'Your fox. Tap to say hello.'}
          accessibilityRole="imagebutton"
        >
          <CoupleCompanion state={lit ? 'glowing' : 'nesting'} size="hero" />
        </SpringPressable>
        <Text style={styles.hint} maxFontSizeMultiplier={maxFontScale}>
          {lit ? 'There it is. That’s what showing up looks like.' : 'Tap to say hello'}
        </Text>
      </View>

        <OnboardingHeading
        title="Name the egg"
        body="It belongs to both of you. It hatches after your first night together, and it never shrinks if you miss one."
      />
      <TextInput
        value={foxName}
        onChangeText={setFoxName}
        placeholder="A name, if you want one"
        placeholderTextColor={palette.content[2]}
        style={styles.name}
        maxLength={24}
      />

      <Animated.View entering={FadeIn.duration(duration.base)} style={styles.question}>
        <Text style={styles.questionTitle} maxFontSizeMultiplier={maxFontScale}>
          How should your nights feel?
        </Text>
        <View style={styles.choices} accessibilityRole="radiogroup">
          {NIGHT_FEELS.map((feel) => (
            <ChoiceCard
              key={feel.id}
              label={feel.label}
              detail={feel.detail}
              icon={feel.icon}
              selected={nightFeel === feel.id}
              onPress={() => setNightFeel(feel.id)}
            />
          ))}
        </View>
      </Animated.View>
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  // Headroom for the halo. At `hero` it is 2.15× the art and reaches ~108pt
  // above the fox; without this the scroll view's top edge sliced it off in a
  // hard horizontal line just under the progress bar.
  hero: { alignItems: 'center', gap: space.sm, paddingTop: space.xxxl + space.xl },
  hint: { ...text.callout, color: palette.content[2], textAlign: 'center' },
  name: {
    ...text.body,
    color: palette.content[0],
    backgroundColor: palette.ink[2],
    borderRadius: 16,
    padding: 14,
  },
  question: { gap: space.md },
  questionTitle: { ...text.heading, color: palette.content[0] },
  choices: { gap: space.sm },
});
