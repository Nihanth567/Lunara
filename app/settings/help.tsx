import React from 'react';
import { Linking, Text, View } from 'react-native';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { TextButton } from '@/components/ui/Chrome';

export default function HelpSettings() {
  const { colors } = useTheme();
  return (
    <View style={{ padding: space.s5, gap: space.s3 }}>
      <Text style={[type.body, { color: colors.text2 }]}>
        Write to us and a person will read it.
      </Text>
      <TextButton label="support@lunara.app" onPress={() => void Linking.openURL('mailto:support@lunara.app')} />
    </View>
  );
}
