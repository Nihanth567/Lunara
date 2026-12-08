import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { maxFontScale, type } from '@/constants/type';
import { kindColor, radius, space, useTheme } from '@/constants/theme';
import { PrimaryButton } from '@/components/ui/Chrome';
import { haptic } from '@/lib/haptics';
import { useTonight } from '@/hooks/useTonight';
import { ANSWER_MAX } from '@/lib/questions';

export default function AnswerSheet() {
  const { colors } = useTheme();
  const router = useRouter();
  const tonight = useTonight();
  const [text, setText] = useState(tonight.mine);
  const [busy, setBusy] = useState(false);
  const kind = kindColor[tonight.kind];
  const left = ANSWER_MAX - text.length;

  const seal = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    try {
      haptic.seal();
      await tonight.seal(text.trim().slice(0, ANSWER_MAX));
      haptic.settle();
      router.back();
    } catch {
      haptic.error();
      Alert.alert("That didn't send.", "It's saved here, so try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.eyebrow, { color: kind.text }]}>{kind.label}</Text>
      <Text style={[type.words, { color: colors.text, marginTop: space.s2 }]} maxFontSizeMultiplier={maxFontScale}>
        {tonight.prompt.text}
      </Text>
      <TextInput
        value={text}
        onChangeText={(value) => setText(value.slice(0, ANSWER_MAX))}
        placeholder={tonight.placeholder}
        placeholderTextColor={colors.text3}
        multiline
        autoFocus
        style={[type.body, styles.input, { color: colors.text, backgroundColor: colors.surface2 }]}
        maxFontSizeMultiplier={maxFontScale}
      />
      {text.length >= 240 ? (
        <Text style={[type.footnote, { color: colors.text2 }]}>{left} left</Text>
      ) : null}
      <PrimaryButton label="Seal" onPress={() => void seal()} disabled={!text.trim() || busy} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: space.s8, gap: space.s4 },
  input: {
    minHeight: 140,
    borderRadius: radius.input,
    padding: space.s4,
    textAlignVertical: 'top',
  },
});
