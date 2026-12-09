import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StarField } from '@/components/StarField';
import { SpringPressable } from '@/components/SpringPressable';
import { PixelSprite } from '@/components/PixelSprite';
import { useApp } from '@/context/AppContext';
import {
  applyPurchase,
  canBuy,
  moonMarket,
  slotUnlocked,
  DECOR_SLOTS,
  type DecorSlot,
  type MarketItem,
} from '@/lib/economy';
import { ART } from '@/lib/artManifest';
import { haptic } from '@/lib/haptics';
import { todayKey } from '@/lib/streak';
import { gradients, palette } from '@/constants/colors';
import { PIXEL_HEX } from '@/lib/pixelPalette';
import { space } from '@/constants/tokens';
import { type as text } from '@/constants/typography';

import { supabase } from '@/lib/supabase';

function loftKey(coupleId: string, field: string) {
  return `lunara_${field}:${coupleId}`;
}

/**
 * The Moon Market. Everything is bought with Embers the couple earned.
 * Nothing is random, timed, or sold for money.
 */
export default function MarketScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { couple } = useApp();
  const [balance, setBalance] = useState(0);
  const [owned, setOwned] = useState<Record<string, string>>({});
  const stall = moonMarket(todayKey());
  const premium = couple?.isSubscribed ?? false;

  const refresh = React.useCallback(async () => {
    if (!couple) return;
    if (couple.isDemoMode) {
      const [bal, items] = await Promise.all([
        AsyncStorage.getItem(loftKey(couple.id, 'embers')),
        AsyncStorage.getItem(loftKey(couple.id, 'decor')),
      ]);
      setBalance(bal ? Number(bal) || 0 : 0);
      setOwned(items ? JSON.parse(items) : {});
      return;
    }
    const { data } = await supabase
      .from('loft_state')
      .select('embers, decor')
      .eq('couple_id', couple.id)
      .maybeSingle();
    setBalance(data?.embers ?? 0);
    setOwned((data?.decor as Record<string, string> | null) ?? {});
  }, [couple]);

  React.useEffect(() => {
    void refresh();
  }, [refresh]);

  const buy = async (item: MarketItem) => {
    const already = Object.values(owned).includes(item.id);
    if (!canBuy({ balance, price: item.price, alreadyOwned: already })) {
      haptic.error();
      Alert.alert('Not yet', 'Embers come from nights together. They are not for sale.');
      return;
    }
    const slot = DECOR_SLOTS.find((candidate) => candidate.startsWith(item.slot) && !owned[candidate] && slotUnlocked(candidate, premium));
    if (!slot) {
      Alert.alert('No open slot', premium ? 'Every matching slot is full.' : 'More slots are part of Lunara+. The items stay earnable.');
      return;
    }
    try {
      if (!couple || couple.isDemoMode) {
        const nextBalance = applyPurchase(balance, item.price);
        const nextOwned = { ...owned, [slot]: item.id };
        if (couple) {
          await AsyncStorage.multiSet([
            [loftKey(couple.id, 'embers'), String(nextBalance)],
            [loftKey(couple.id, 'decor'), JSON.stringify(nextOwned)],
          ]);
        }
        setBalance(nextBalance);
        setOwned(nextOwned);
      } else {
        const { data, error } = await supabase.rpc('purchase_decor', { p_item_id: item.id, p_slot: slot });
        if (error) throw new Error(error.message);
        setBalance(typeof data === 'number' ? data : balance);
        await refresh();
      }
      haptic.market();
    } catch (error) {
      haptic.error();
      Alert.alert('That didn’t place', error instanceof Error ? error.message : 'Try again in a moment.');
    }
  };

  return (
    <LinearGradient colors={gradients.screen} style={styles.screen}>
      <StarField />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, padding: space.xl, gap: 12 }}>
        <SpringPressable onPress={() => router.back()}><Text style={styles.back}>Back</Text></SpringPressable>
        <Text style={styles.title}>Moon Market</Text>
        <Text style={styles.body}>{balance} embers. Shared, earned, never bought.</Text>
        {stall.map((item) => (
          <View key={item.id} style={styles.row}>
            <View style={[styles.swatch, { backgroundColor: PIXEL_HEX[item.swatch] }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.body}>{item.price} embers</Text>
            </View>
            <SpringPressable onPress={() => void buy(item)}><Text style={styles.buy}>Place</Text></SpringPressable>
          </View>
        ))}
        <Text style={styles.body}>Placed</Text>
        {(Object.entries(owned) as [DecorSlot, string][]).map(([slot, id]) => (
          <Text key={slot} style={styles.body}>{slot}: {id}</Text>
        ))}
        {ART.prop('plant') ? <PixelSprite grid={ART.prop('plant')!} scale={4} /> : null}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  back: { ...text.callout, color: palette.content[1] },
  title: { fontFamily: 'PressStart2P_400Regular', fontSize: 12, color: palette.content[0], lineHeight: 20 },
  body: { ...text.callout, color: palette.content[1] },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: palette.ink[2], padding: 12, borderRadius: 16, borderWidth: 2, borderColor: PIXEL_HEX[1] },
  swatch: { width: 16, height: 16 },
  name: { ...text.label, color: palette.content[0] },
  buy: { ...text.label, color: palette.ink[0] },
});
