import { Text, View } from 'react-native';
import { type } from '@/constants/type';
import { useTheme } from '@/constants/theme';

export default function WeeklyRecapScreen() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, padding: 24, paddingTop: 80 }}>
      <Text style={[type.title1, { color: colors.text }]}>Your week</Text>
      <Text style={[type.body, { color: colors.text2 }]}>A weekly look arrives in a later update.</Text>
    </View>
  );
}
