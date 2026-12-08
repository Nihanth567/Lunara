import React from 'react';
import { Text, View } from 'react-native';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { TextButton } from '@/components/ui/Chrome';
import { useApp } from '@/context/AppContext';

const HOURS = [20, 21, 22];

export default function ReminderSettings() {
  const { colors } = useTheme();
  const { notificationSettings, setNotificationSettings } = useApp();
  return (
    <View style={{ padding: space.s5, gap: space.s3 }}>
      <Text style={[type.body, { color: colors.text2 }]}>
        One reminder a night, and only if you have not answered yet.
      </Text>
      {HOURS.map((hour) => (
        <TextButton
          key={hour}
          label={notificationSettings.reminderHour === hour ? `${label(hour)}, selected` : label(hour)}
          onPress={() => {
            void setNotificationSettings({ ...notificationSettings, reminderHour: hour, reminderMinute: 0, enabled: true });
          }}
        />
      ))}
    </View>
  );
}

function label(hour: number): string {
  if (hour === 20) return '8 pm';
  if (hour === 22) return '10 pm';
  return '9 pm';
}
