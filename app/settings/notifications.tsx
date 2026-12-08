import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { SpringPressable } from '@/components/SpringPressable';
import { DEFAULT_NOTICE_PREFS, NOTICE_PREFS_KEY, NOTICE_ROWS, QUIET_HOURS, type NoticePrefs } from '@/lib/noticePrefs';

export default function NotificationSettings() {
  const { colors } = useTheme();
  const [prefs, setPrefs] = useState<NoticePrefs>(DEFAULT_NOTICE_PREFS);

  useEffect(() => {
    void AsyncStorage.getItem(NOTICE_PREFS_KEY).then((raw) => {
      if (!raw) return;
      setPrefs({ ...DEFAULT_NOTICE_PREFS, ...JSON.parse(raw) as NoticePrefs });
    });
  }, []);

  const toggle = (key: keyof NoticePrefs) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    void AsyncStorage.setItem(NOTICE_PREFS_KEY, JSON.stringify(next));
  };

  return (
    <ScrollView contentContainerStyle={{ padding: space.s5, gap: space.s3 }}>
      <Text style={[type.callout, { color: colors.text2 }]}>{QUIET_HOURS}</Text>
      {NOTICE_ROWS.map((row) => (
        <SpringPressable key={row.key} onPress={() => toggle(row.key)} haptic="selection" feedback="highlight">
          <View style={{ paddingVertical: space.s3 }}>
            <Text style={[type.headline, { color: colors.text }]}>{row.label}</Text>
            <Text style={[type.footnote, { color: colors.text2 }]}>{prefs[row.key] ? 'On' : 'Off'}</Text>
          </View>
        </SpringPressable>
      ))}
    </ScrollView>
  );
}
