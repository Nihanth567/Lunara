import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { TextButton } from '@/components/ui/Chrome';
import { hapticsEnabled, loadHapticsEnabled, saveHapticsEnabled } from '@/lib/haptics';

export default function HapticsSettings() {
  const { colors } = useTheme();
  const [on, setOn] = useState(hapticsEnabled());
  useEffect(() => {
    void loadHapticsEnabled().then(() => setOn(hapticsEnabled()));
  }, []);
  return (
    <View style={{ padding: space.s5, gap: space.s4 }}>
      <Text style={[type.body, { color: colors.text2 }]}>
        Sounds are quiet in this version. Haptics follow this switch and your phone.
      </Text>
      <TextButton
        label={on ? 'Haptics, on' : 'Haptics, off'}
        onPress={() => {
          const next = !on;
          setOn(next);
          void saveHapticsEnabled(next);
        }}
      />
    </View>
  );
}
