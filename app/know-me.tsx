import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { StarField } from '@/components/StarField';
import { SpringPressable } from '@/components/SpringPressable';
import { ScreenLoading } from '@/components/ScreenLoading';
import { useApp } from '@/context/AppContext';
import { useKnowMe } from '@/hooks/useKnowMe';
import {
  KNOW_ME_QUESTIONS,
  matchedGuesses,
  revealOpen,
  roundComplete,
  scoreLine,
  visibleAnswers,
} from '@/lib/knowMe';
import { DEMO_PARTNER_ID } from '@/lib/drops';
import { haptic } from '@/lib/haptics';
import { gradients, palette, tint } from '@/constants/colors';
import { duration, radius, space } from '@/constants/tokens';
import { type as text } from '@/constants/typography';

/**
 * A playful round. Answers stay sealed until both of you finish — the same
 * shape as the nightly ritual, without any of its seriousness.
 */
export default function KnowMeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, couple } = useApp();
  const { answers, loading, roundId, saveAnswer } = useKnowMe();
  const [role, setRole] = useState<'self' | 'guess'>('self');
  const [index, setIndex] = useState(0);
  const me = user?.id ?? '';
  const partner = couple?.isDemoMode ? DEMO_PARTNER_ID : couple?.partnerId ?? '';
  const mineDone = roundComplete(answers, me, roundId);
  const theirsDone = partner ? roundComplete(answers, partner, roundId) : false;
  const open = revealOpen(mineDone, theirsDone);
  const question = KNOW_ME_QUESTIONS[index];

  const choose = async (choiceId: string) => {
    try {
      await saveAnswer(question.id, role, choiceId);
      haptic.selection();
      if (index < KNOW_ME_QUESTIONS.length - 1) setIndex((value) => value + 1);
      else if (role === 'self') {
        setRole('guess');
        setIndex(0);
      }
    } catch (error) {
      haptic.error();
      Alert.alert('Couldn’t save that', error instanceof Error ? error.message : 'Try again.');
    }
  };

  const score = matchedGuesses(answers, me, partner, roundId);
  const shown = visibleAnswers(answers, me, partner, roundId);

  return (
    <LinearGradient colors={gradients.screen} style={styles.screen}>
      <StarField />
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 32,
          paddingHorizontal: space.xl,
          gap: space.lg,
        }}
      >
        <View style={styles.header}>
          <SpringPressable onPress={() => router.back()} scaleTo={0.92} accessibilityLabel="Back" style={styles.back}>
            <Ionicons name="chevron-back" size={22} color={palette.content[0]} />
          </SpringPressable>
          <Text style={styles.title}>How well do you know me?</Text>
        </View>
        {loading ? (
          <ScreenLoading fullScreen={false} accessibilityLabel="Loading this round" />
        ) : open ? (
          <View style={styles.stack}>
            <Text style={styles.score}>{scoreLine(score.matched, score.total)}</Text>
            <Text style={styles.meta}>
              {score.matched} of {score.total} guesses lined up. Nothing here is a grade.
            </Text>
            {KNOW_ME_QUESTIONS.map((item) => {
              const guess = shown.find(
                (answer) => answer.userId === me && answer.questionId === item.id && answer.role === 'guess',
              );
              const theirs = shown.find(
                (answer) => answer.userId === partner && answer.questionId === item.id && answer.role === 'self',
              );
              const guessLabel = item.options.find((option) => option.id === guess?.choiceId)?.label;
              const theirLabel = item.options.find((option) => option.id === theirs?.choiceId)?.label;
              return (
                <View key={item.id} style={styles.card}>
                  <Text style={styles.prompt}>{item.guess}</Text>
                  <Text style={styles.line}>You guessed: {guessLabel}</Text>
                  <Text style={styles.line}>They said: {theirLabel}</Text>
                </View>
              );
            })}
          </View>
        ) : mineDone ? (
          <View style={styles.card}>
            <Text style={styles.prompt}>Yours is in.</Text>
            <Text style={styles.line}>
              Theirs stays sealed until they finish this round too. No peeking — that’s the game.
            </Text>
          </View>
        ) : (
          <Animated.View key={`${role}-${question.id}`} entering={FadeInDown.duration(duration.base)} style={styles.stack}>
            <Text style={styles.meta}>
              {role === 'self' ? 'About you' : 'Your guess'} · {index + 1} of {KNOW_ME_QUESTIONS.length}
            </Text>
            <Text style={styles.prompt}>{role === 'self' ? question.self : question.guess}</Text>
            {question.options.map((option) => (
              <SpringPressable
                key={option.id}
                style={styles.choice}
                scaleTo={0.98}
                haptic="selection"
                onPress={() => void choose(option.id)}
              >
                <Text style={styles.choiceText}>{option.label}</Text>
              </SpringPressable>
            ))}
          </Animated.View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  back: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tint.cream(0.08),
  },
  title: { ...text.heading, color: palette.content[0], flex: 1 },
  stack: { gap: space.md },
  score: { ...text.heading, color: palette.content[0] },
  meta: { ...text.callout, color: palette.content[2] },
  prompt: { ...text.heading, fontSize: 22, color: palette.content[0] },
  card: {
    backgroundColor: palette.ink[2],
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    padding: space.lg,
    gap: space.sm,
  },
  line: { ...text.body, color: palette.content[1] },
  choice: {
    backgroundColor: palette.ink[2],
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    padding: space.lg,
    borderWidth: 1,
    borderColor: tint.cream(0.08),
  },
  choiceText: { ...text.body, color: palette.content[0] },
});
