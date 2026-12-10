import React from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { TextButton } from '@/components/ui/Chrome';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';

export default function CoupleSettings() {
  const { colors } = useTheme();
  const router = useRouter();
  const { couple, signOut, exitDemoMode, refreshSharedState } = useApp();
  const partner = couple?.partnerName || 'your partner';

  const leave = () => {
    Alert.alert(
      `Leave ${partner}?`,
      "You'll each keep your own memories. If you pay for Plus, it stays with you, and it can cover a new partner after 7 days.",
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                const { error } = await supabase.rpc('unpair_couple');
                if (error) throw new Error(error.message);
                await refreshSharedState();
                haptic.success();
                router.replace('/(onboarding)/invite');
              } catch (error) {
                haptic.error();
                Alert.alert('Could not leave', error instanceof Error ? error.message : 'Try again.');
              }
            })();
          },
        },
      ],
    );
  };

  return (
    <View style={{ padding: space.s5, gap: space.s3 }}>
      <Text style={[type.body, { color: colors.text2 }]}>
        {couple?.partnerJoined ? `You and ${partner}.` : 'Waiting for your person.'}
      </Text>
      {couple && !couple.isDemoMode ? <TextButton label="Leave this couple" onPress={leave} /> : null}
      {couple?.isDemoMode ? (
        <TextButton
          label="Leave the practice night"
          onPress={() => {
            void exitDemoMode().then(() => router.replace('/(onboarding)/invite'));
          }}
        />
      ) : null}
      <TextButton
        label="Sign out"
        onPress={() => {
          void signOut().then(() => router.replace('/(onboarding)/welcome'));
        }}
      />
    </View>
  );
}
