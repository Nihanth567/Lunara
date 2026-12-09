import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { type } from '@/constants/type';
import { radius, space, useTheme } from '@/constants/theme';
import { PrimaryButton } from '@/components/ui/Chrome';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/context/AppContext';

export default function SendScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { sendDrop } = useApp();
  const [note, setNote] = useState('');
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>Send something</Text>
      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder="A note, if you want one."
        placeholderTextColor={colors.text3}
        style={[type.body, styles.input, { color: colors.text, backgroundColor: colors.surface2 }]}
      />
      <PrimaryButton
        label="Send"
        disabled={!note.trim()}
        onPress={() => {
          void sendDrop({ kind: 'note', caption: note.trim() }).then(() => {
            haptic.success();
            router.back();
          }).catch((error: unknown) => {
            haptic.error();
            Alert.alert('That did not send.', error instanceof Error ? error.message : 'Try again in a moment.');
          });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 72, gap: space.s4 },
  input: { minHeight: 100, borderRadius: radius.input, padding: space.s4 },
});
