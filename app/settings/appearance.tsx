import React from 'react';
import { View } from 'react-native';
import { space } from '@/constants/theme';
import { saveAppearance, useTheme, type AppearanceChoice } from '@/constants/theme';
import { TextButton } from '@/components/ui/Chrome';

const CHOICES: { id: AppearanceChoice; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export default function AppearanceSettings() {
  const { appearance } = useTheme();
  return (
    <View style={{ padding: space.s5, gap: space.s3 }}>
      {CHOICES.map((choice) => (
        <TextButton
          key={choice.id}
          label={appearance === choice.id ? `${choice.label}, selected` : choice.label}
          onPress={() => void saveAppearance(choice.id)}
        />
      ))}
    </View>
  );
}
