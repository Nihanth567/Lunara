import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type } from '@/constants/type';
import { radius, space, useTheme } from '@/constants/theme';
import { PrimaryButton } from '@/components/ui/Chrome';

export default function NameScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [name, setName] = useState('');
  const bad = /[^\p{L}\p{M}'’ -]/u.test(name) || name.trim().length > 40;
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>Name your fox.</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="A gentle name"
        placeholderTextColor={colors.text3}
        style={[type.body, styles.input, { color: colors.text, backgroundColor: colors.surface2 }]}
        autoFocus
      />
      <Text style={[type.footnote, { color: colors.text2 }]}>Only your partner will see it.</Text>
      {bad ? <Text style={[type.callout, { color: colors.danger }]}>Just your first name is perfect.</Text> : null}
      <PrimaryButton
        label="Continue"
        disabled={name.trim().length < 1 || bad}
        onPress={() => {
          void AsyncStorage.multiSet([
            ['lunara_pending_name_v1', name.trim()],
            ['lunara_fox_name_v1', name.trim()],
          ]).then(() => router.push('/(onboarding)/color'));
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 80, gap: space.s4 },
  input: { borderRadius: radius.input, padding: space.s4 },
});
