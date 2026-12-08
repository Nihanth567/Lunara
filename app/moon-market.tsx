import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { SpringPressable } from '@/components/SpringPressable';
import { haptic } from '@/lib/haptics';
import { useMarket } from '@/hooks/useMarket';
import { useRouter } from 'expo-router';
import {
  MARKET_GROUPS,
  MARKET_ITEMS,
  SEASONAL_NOTE,
  type MarketItem,
} from '@/lib/moonMarket';

export default function MoonMarketScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const market = useMarket();
  const [drift, setDrift] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const y = useSharedValue(0);
  const fade = useSharedValue(1);
  const driftStyle = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: [{ translateY: reduced ? 0 : y.value }],
  }));

  const buy = async (item: MarketItem) => {
    if (item.plusOnly && !market.plus) {
      router.push('/(modals)/paywall');
      return;
    }
    const result = await market.buy(item.id);
    if (!result.ok) {
      if (result.reason === 'short') {
        Alert.alert('Not enough stones yet.', 'Another night you both answer adds one.');
      } else if (result.reason === 'plus') {
        router.push('/(modals)/paywall');
      }
      return;
    }
    if (result.already) return;
    haptic.success();
    setDrift(item.id);
    y.value = 0;
    fade.value = 1;
    y.value = withTiming(72, { duration: reduced ? 200 : 480 });
    fade.value = withTiming(0, { duration: reduced ? 200 : 480 });
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <Text style={[type.title1, { color: colors.text }]}>Moon Market</Text>
      <Text style={[type.callout, { color: colors.text2, marginTop: space.s2 }]}>
        {market.balance} stones, shared. A night you both answer adds one. A full moon adds two.
      </Text>
      {drift ? (
        <Animated.View style={[styles.drift, { backgroundColor: colors.accent }, driftStyle]} />
      ) : null}
      {MARKET_GROUPS.map((group) => (
        <View key={group.id} style={{ marginTop: space.s8 }}>
          <Text style={[type.headline, { color: colors.text }]}>{group.label}</Text>
          {MARKET_ITEMS.filter((item) => item.group === group.id && !item.plusOnly).map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              owned={market.ownedIds.includes(item.id)}
              onBuy={() => void buy(item)}
            />
          ))}
        </View>
      ))}
      <View style={{ marginTop: space.s8 }}>
        <Text style={[type.headline, { color: colors.text }]}>Winter</Text>
        <Text style={[type.callout, { color: colors.text2, marginTop: space.s2 }]}>{SEASONAL_NOTE}</Text>
        {MARKET_ITEMS.filter((item) => item.seasonal === 'winter').map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            owned={market.ownedIds.includes(item.id)}
            onBuy={() => void buy(item)}
            locked={!market.plus}
          />
        ))}
      </View>
    </ScrollView>
  );
}

function ItemCard({
  item,
  owned,
  locked,
  onBuy,
}: {
  item: MarketItem;
  owned: boolean;
  locked?: boolean;
  onBuy: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      <Text style={[type.question, { color: colors.text, fontSize: 22 }]}>{item.name}</Text>
      <Text style={[type.body, { color: colors.text2, marginTop: space.s2 }]}>{item.line}</Text>
      <SpringPressable onPress={onBuy} disabled={owned} style={styles.price} haptic="none">
        <Text style={[type.headline, { color: owned ? colors.text3 : colors.link }]}>
          {owned ? 'In the cove' : locked ? 'With Lunara Plus' : `${item.price} stones`}
        </Text>
      </SpringPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.s5, paddingTop: 72, paddingBottom: 80 },
  card: {
    marginTop: space.s4,
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    padding: space.s5,
  },
  price: { marginTop: space.s3, minHeight: 44, justifyContent: 'center' },
  drift: { width: 18, height: 18, borderRadius: 9, marginTop: space.s4 },
});
