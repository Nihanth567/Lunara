import { Text, View } from 'react-native';
import { Link } from 'expo-router';
import { type } from '@/constants/type';
import { useTheme } from '@/constants/theme';

export default function NotFound() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, padding: 24, justifyContent: 'center' }}>
      <Text style={[type.title1, { color: colors.text }]}>That page is not here.</Text>
      <Link href="/(app)" style={[type.callout, { color: colors.link, marginTop: 16 }]}>Back to Tonight</Link>
    </View>
  );
}
