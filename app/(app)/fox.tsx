import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type } from '@/constants/type';
import { hero, space, useTheme } from '@/constants/theme';
import { FoxClip } from '@/components/fox/FoxClip';
import { Starlight } from '@/components/Starlight';
import { useApp } from '@/context/AppContext';

export default function FoxScreen() {
  const { colors } = useTheme();
  const { user } = useApp();
  const [foxName, setFoxName] = useState(user?.name || 'Your fox');
  useEffect(() => {
    void AsyncStorage.getItem('lunara_fox_name_v1').then((value) => {
      if (value) setFoxName(value);
    });
  }, []);
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <View style={styles.card}>
        <Starlight count={3} />
        <FoxClip pose="idle" height={360} />
        <Text style={[type.title1, { color: hero.ink, padding: space.s5 }]}>{foxName}</Text>
      </View>
      <Text style={[type.callout, { color: colors.text2, marginTop: space.s4 }]}>
        A gentle fox. It waits with you, and never asks you to hurry.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s4, paddingTop: 56 },
  card: { borderRadius: 34, overflow: 'hidden', backgroundColor: '#2A1043' },
});
