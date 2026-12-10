import { Text, View } from 'react-native';
import { type } from '@/constants/type';
import { useTheme } from '@/constants/theme';

export default function KeepsakesScreen() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, padding: 24, paddingTop: 80 }}>
      <Text style={[type.title1, { color: colors.text }]}>Keepsakes</Text>
      <Text style={[type.body, { color: colors.text2 }]}>Longer questions come back later. Tonight is one line.</Text>
    </View>
  );
}
