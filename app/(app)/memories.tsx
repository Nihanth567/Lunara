import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { maxFontScale, maxFontScaleDisplay, type } from '@/constants/type';
import { kindColor, space, useTheme, type QuestionKind } from '@/constants/theme';
import { SpringPressable } from '@/components/SpringPressable';
import { useApp } from '@/context/AppContext';
import { findPrompt } from '@/lib/questions';
import { stonesFor } from '@/lib/stones';
import { useLaunch } from '@/hooks/useLaunch';

export default function MemoriesScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { entries, couple } = useApp();
  const launch = useLaunch();
  const stones = stonesFor(
    couple?.id ?? 'solo',
    entries.map((entry) => ({
      date: entry.date,
      bothSubmitted: entry.submitted && entry.partnerSubmitted,
      kind: (findPrompt(entry.promptKey)?.kind === 'special' ? 'remember' : findPrompt(entry.promptKey)?.kind) as QuestionKind | undefined,
    })),
  );
  const months = new Map<string, typeof stones>();
  for (const stone of stones) {
    const month = stone.date.slice(0, 7);
    months.set(month, [...(months.get(month) ?? []), stone]);
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <Text style={[type.display, { color: colors.text }]} maxFontSizeMultiplier={maxFontScaleDisplay}>
        {stones.length} nights together
      </Text>
      {launch.doodles.length > 0 ? (
        <View style={{ marginTop: space.s6 }}>
          <Text style={[type.headline, { color: colors.text }]}>Doodles</Text>
          {launch.doodles.map((doodle) => (
            <Text key={doodle.id} style={[type.callout, { color: colors.text2, marginTop: space.s2 }]}>
              {doodle.fromName} sent a doodle.
            </Text>
          ))}
        </View>
      ) : null}
      {stones.length === 0 ? (
        <Text style={[type.body, { color: colors.text2, marginTop: space.s4 }]} maxFontSizeMultiplier={maxFontScale}>
          {couple?.partnerJoined
            ? 'Your first stone shows up after your first night together.'
            : 'Once your partner joins, every night you both answer becomes a stone here.'}
        </Text>
      ) : null}
      {[...months.entries()].map(([month, row]) => (
        <View key={month} style={{ marginTop: space.s8 }}>
          <Text style={[type.headline, { color: colors.text }]}>{monthLabel(month)}</Text>
          <View style={styles.grid}>
            {row.map((stone) => {
              const fill = kindColor[(stone.kind === 'special' ? 'remember' : stone.kind) as QuestionKind].fill;
              return (
                <SpringPressable key={stone.date} onPress={() => router.push(`/night/${stone.date}`)} style={styles.cell}>
                  <View style={[styles.stone, { backgroundColor: fill, borderColor: colors.ink, borderRadius: 8 + (stone.shape % 5) * 4 }]} />
                </SpringPressable>
              );
            })}
          </View>
        </View>
      ))}
      {entries.filter((entry) => (entry.submitted || entry.partnerSubmitted) && !(entry.submitted && entry.partnerSubmitted)).map((entry) => (
        <SpringPressable key={entry.date} onPress={() => router.push(`/night/${entry.date}`)} style={{ marginTop: space.s4 }}>
          <Text style={[type.callout, { color: colors.text2 }]}>
            {entry.date}. Only you answered this night.
          </Text>
        </SpringPressable>
      ))}
    </ScrollView>
  );
}

function monthLabel(month: string): string {
  const [year, m] = month.split('-').map(Number);
  const name = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1];
  return `${name} ${year}`;
}

const styles = StyleSheet.create({
  content: { paddingTop: 72, paddingHorizontal: space.s5, paddingBottom: 120 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: space.s4 },
  cell: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  stone: { width: 44, height: 36, borderWidth: 1.5 },
});
