import React from 'react';
import { Text, View } from 'react-native';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { TextButton } from '@/components/ui/Chrome';
import { useLaunch } from '@/hooks/useLaunch';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function QuestionSettings() {
  const { colors } = useTheme();
  const launch = useLaunch();
  return (
    <View style={{ padding: space.s5, gap: space.s3 }}>
      <Text style={[type.body, { color: colors.text2 }]}>
        One night a week, one of you writes the question. If it is still blank by evening, the usual one is used.
      </Text>
      {DAYS.map((day, index) => (
        <TextButton
          key={day}
          label={launch.questionWeekday === index ? `${day}, selected` : day}
          onPress={() => void launch.setWeekday(index)}
        />
      ))}
      <TextButton
        label={launch.moodPush ? 'Mood notes, on' : 'Mood notes, off'}
        onPress={() => void launch.setMoodPush(!launch.moodPush)}
      />
      <Text style={[type.footnote, { color: colors.text3 }]}>
        A mood note stays on the sky. A push is off unless you turn it on.
      </Text>
    </View>
  );
}
