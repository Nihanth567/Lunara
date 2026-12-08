import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { type } from '@/constants/type';
import { radius, space, useTheme } from '@/constants/theme';
import { PrimaryButton } from '@/components/ui/Chrome';
import { haptic } from '@/lib/haptics';
import { useTonight } from '@/hooks/useTonight';
import { ANSWER_MAX } from '@/lib/questions';

export default function FirstQuestion() {
  const { colors } = useTheme();
  const router = useRouter();
  const tonight = useTonight();
  const [text, setText] = useState('');
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.eyebrow, { color: colors.text2 }]}>Your first question</Text>
      <Text style={[type.question, { color: colors.text }]}>{tonight.prompt.text}</Text>
      <TextInput
        value={text}
        onChangeText={(value) => setText(value.slice(0, ANSWER_MAX))}
        placeholder="Say it the way you'd say it out loud."
        placeholderTextColor={colors.text3}
        multiline
        style={[type.body, styles.input, { color: colors.text, backgroundColor: colors.surface2 }]}
      />
      <PrimaryButton
        label="Seal it"
        disabled={!text.trim()}
        onPress={() => {
          void tonight.seal(text.trim()).then(() => {
            haptic.success();
            Alert.alert('Sealed.', 'It opens when your partner answers theirs.', [
              { text: 'Continue', onPress: () => router.push('/(onboarding)/notify') },
            ]);
          }).catch(() => {
            haptic.error();
            Alert.alert("That didn't send.", "It's saved here, so try again in a moment.");
          });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 80, gap: space.s4 },
  input: { minHeight: 120, borderRadius: radius.input, padding: space.s4 },
});
