import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StarField } from '@/components/StarField';
import { VoiceNotePlayer } from '@/components/VoiceNotePlayer';
import { SpringPressable } from '@/components/SpringPressable';
import { EmptyState } from '@/components/EmptyState';
import { useApp } from '@/context/AppContext';
import { partnerLabel } from '@/lib/partner';
import { formatMomentDate, formatMomentDateLong, momentSections, type MomentSection } from '@/lib/moments';
import { growFollowUpLabel } from '@/lib/growCheckBack';
import { resolveReaction } from '@/lib/reactions';
import { hitSlopFor, pressScale, radius, space } from '@/constants/tokens';
import { palette, tint } from '@/constants/colors';
import { type as text } from '@/constants/typography';

/**
 * One night, in full: both partners' three answers side by side, with any
 * voice notes playable inline.
 *
 * Nothing is fetched here — the entry already lives in `AppContext`, and its
 * partner half is only present at all if the reveal gate opened for that date.
 * That's why this screen needs no permission checks of its own.
 */

function Answer({
  name,
  text,
  voice,
  voiceDurationMs,
  color,
}: {
  name: string;
  text: string;
  voice: string | null;
  voiceDurationMs: number | null;
  color: string;
}) {
  if (!text && !voice) return null;
  return (
    <View style={styles.answer}>
      <Text style={styles.answerName}>{name}</Text>
      {text ? <Text style={styles.answerText}>{text}</Text> : null}
      {voice ? (
        <View style={styles.answerVoice}>
          <VoiceNotePlayer
            source={voice}
            durationMs={voiceDurationMs}
            color={color}
            compact
          />
        </View>
      ) : null}
    </View>
  );
}

function Section({
  section,
  myName,
  partnerName,
}: {
  section: MomentSection;
  myName: string;
  partnerName: string;
}) {
  const empty = !section.mine && !section.theirs && !section.myVoice && !section.theirVoice;
  if (empty) return null;

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionDot, { backgroundColor: section.color }]} />
        <Text style={[styles.sectionTitle, { color: section.color }]}>{section.title}</Text>
      </View>
      <Text style={styles.sectionQuestion}>{section.question}</Text>
      <View style={styles.sectionBody}>
        <Answer
          name={myName}
          text={section.mine}
          voice={section.myVoice}
          voiceDurationMs={section.myVoiceDurationMs}
          color={section.color}
        />
        <Answer
          name={partnerName}
          text={section.theirs}
          voice={section.theirVoice}
          voiceDurationMs={section.theirVoiceDurationMs}
          color={section.color}
        />
      </View>
    </View>
  );
}

export default function MomentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { date } = useLocalSearchParams<{ date: string }>();
  const { entries, couple, user } = useApp();

  const entry = entries.find((e) => e.date === date) ?? null;
  const myName = user?.name || 'You';
  const partnerName = partnerLabel(couple, 'Partner');

  const topPad = insets.top + (Platform.OS === 'web' ? 67 : 0);
  const bottomPad = insets.bottom + 32 + (Platform.OS === 'web' ? 34 : 0);

  if (!entry) {
    return (
      <LinearGradient colors={[palette.ink[0], palette.ink[2]]} style={styles.container}>
        <StarField />
        <EmptyState
          style={styles.missing}
          title="That night isn't here anymore"
          body="It may have been removed, or it hasn't synced to this phone yet."
          action={{ label: 'Back to Moments', onPress: () => router.back() }}
        />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[palette.ink[0], palette.ink[1], palette.ink[3], palette.ink[1], palette.ink[0]]}
      locations={[0, 0.3, 0.55, 0.8, 1]}
      style={styles.container}
    >
      <StarField />

      <SpringPressable
        style={[styles.closeButton, { top: topPad + 12 }]}
        onPress={() => router.back()}
        scaleTo={pressScale.icon}
        hitSlop={hitSlopFor(40)}
        accessibilityLabel="Back to Moments"
      >
        <Ionicons name="chevron-back" size={22} color={palette.content[1]} />
      </SpringPressable>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 62, paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{formatMomentDate(entry.date)}</Text>
          <Text style={styles.subtitle}>{formatMomentDateLong(entry.date)}</Text>
        </View>

        {momentSections(entry).map((section) => (
          <Section
            key={section.key}
            section={section}
            myName={myName}
            partnerName={partnerName}
          />
        ))}

        {/* The check-back reply, kept beside the Grow note it belongs to */}
        {(entry.growFollowUp || entry.partnerGrowFollowUp) && (
          <View style={styles.followUp}>
            <Ionicons name="leaf-outline" size={14} color={palette.accent.success} />
            <Text style={styles.followUpText}>
              {entry.growFollowUp
                ? `You checked back the next day: ${growFollowUpLabel(entry.growFollowUp)}.`
                : `${partnerName} checked back the next day: ${growFollowUpLabel(entry.partnerGrowFollowUp!)}.`}
            </Text>
          </View>
        )}

        {/*
          How the night landed, as the two chips it was left as.

          This used to build a sentence — "{name} felt {reaction}" — out of the
          raw stored string, which only worked while every label happened to be
          an adjective. It now renders the reaction itself, resolved through the
          same table the reveal writes from, so the words can change without
          this screen producing grammar nobody wrote.
        */}
        {(entry.myReaction || entry.partnerReaction) && (
          <View style={styles.reactions}>
            {([
              [myName, entry.myReaction],
              [partnerName, entry.partnerReaction],
            ] as const).map(([name, stored]) => {
              const reaction = resolveReaction(stored);
              if (!reaction) return null;
              return (
                <View key={name} style={styles.reactionChip}>
                  <Ionicons name={reaction.icon as never} size={13} color={reaction.color} />
                  <Text style={styles.reactionName}>{name}</Text>
                  <Text style={[styles.reactionLabel, { color: reaction.color }]}>
                    {reaction.label}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 22 },
  closeButton: {
    position: 'absolute',
    left: 22,
    zIndex: 10,
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: palette.ink[2],
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: { marginBottom: 28, gap: 4 },
  title: { fontSize: 26, fontFamily: 'Nunito_800ExtraBold', color: palette.content[0] },
  subtitle: { fontSize: 14, fontFamily: 'Nunito_400Regular', color: palette.content[2] },

  section: { marginBottom: 26, gap: 10 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  sectionDot: { width: 7, height: 7, borderRadius: 3.5 },
  sectionQuestion: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: 'Nunito_700Bold',
    color: palette.content[0],
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: 'Nunito_700Bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sectionBody: { gap: 10 },

  answer: {
    backgroundColor: palette.ink[2],
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(247, 241, 232,0.08)',
    padding: 16,
    gap: 7,
  },
  answerName: {
    fontSize: 12,
    fontFamily: 'Nunito_600SemiBold',
    color: palette.content[2],
    letterSpacing: 0.3,
  },
  answerText: {
    fontSize: 14,
    fontFamily: 'Nunito_400Regular',
    color: palette.content[1],
    lineHeight: 22,
  },
  answerVoice: { marginTop: 2 },

  followUp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(125, 222, 181,0.16)',
    backgroundColor: 'rgba(125, 222, 181,0.05)',
  },
  followUpText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Nunito_400Regular',
    color: palette.content[1],
    lineHeight: 19,
  },

  reactions: { gap: space.sm, alignItems: 'center', marginTop: space.xs },
  reactionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: space.md,
    borderRadius: radius.full,
    borderCurve: 'continuous',
    backgroundColor: tint.cream(0.05),
    borderWidth: 1,
    borderColor: tint.cream(0.09),
  },
  // Was `#3A3149` — the hairline colour, used as text, at roughly 1.5:1 on the
  // page. It was not readable; it was invisible.
  reactionName: { ...text.caption, color: palette.content[2] },
  reactionLabel: { ...text.caption },

  missing: { flex: 1, justifyContent: 'center', paddingTop: 0 },
});
