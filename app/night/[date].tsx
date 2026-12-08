import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { maxFontScale, type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { findPrompt } from '@/lib/questions';
import { replyLabel } from '@/lib/replies';

export default function NightDetail() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { colors } = useTheme();
  const { entries } = useApp();
  const entry = entries.find((row) => row.date === date);
  const prompt = findPrompt(entry?.promptKey);
  const legacy = !entry?.promptKey && Boolean(entry?.grateful || entry?.cute || entry?.grow);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <Text style={[type.footnote, { color: colors.text2 }]}>{date}</Text>
      <Text style={[type.question, { color: colors.text, marginTop: space.s3 }]} maxFontSizeMultiplier={1.3}>
        {prompt?.text || (legacy ? 'That night, in three notes' : 'This night')}
      </Text>
      {legacy ? (
        <View style={{ marginTop: space.s5, gap: space.s4 }}>
          <Note label="Grateful" body={entry?.grateful} />
          <Note label="Cute" body={entry?.cute} />
          <Note label="Grow" body={entry?.grow} />
        </View>
      ) : (
        <View style={{ marginTop: space.s5, gap: space.s4 }}>
          <Note label="Them" body={entry?.partnerAnswer || entry?.partnerGrateful} />
          <Note label="You" body={entry?.answer || entry?.grateful} />
          {entry?.myReaction ? <Text style={[type.footnote, { color: colors.text2 }]}>You: {replyLabel(entry.myReaction)}</Text> : null}
          {entry?.partnerReaction ? <Text style={[type.footnote, { color: colors.text2 }]}>Them: {replyLabel(entry.partnerReaction)}</Text> : null}
        </View>
      )}
    </ScrollView>
  );
}

function Note({ label, body }: { label: string; body?: string }) {
  const { colors } = useTheme();
  if (!body) return null;
  return (
    <View>
      <Text style={[type.footnote, { color: colors.text2 }]}>{label}</Text>
      <Text style={[type.words, { color: colors.text, marginTop: space.s1 }]} maxFontSizeMultiplier={maxFontScale}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.s5, paddingTop: 72 },
});
