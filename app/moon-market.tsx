import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useReducedMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { type } from '@/constants/type';
import { space, useTheme } from '@/constants/theme';
import { SpringPressable } from '@/components/SpringPressable';
import { FoxClip } from '@/components/fox/FoxClip';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';
import { haptic } from '@/lib/haptics';
import { useMarket } from '@/hooks/useMarket';
import { useRouter } from 'expo-router';
import { MARKET_ITEMS, SEASONAL_NOTE, type MarketItem } from '@/lib/moonMarket';

const art: Record<string, number> = {
  scarf: require('../assets/companion/fox-v2/market-items/item-scarf.jpg'),
  'flower-crown': require('../assets/companion/fox-v2/market-items/item-crown.jpg'),
  'tiny-lantern': require('../assets/companion/fox-v2/market-items/item-lantern.jpg'),
  'moon-ribbon': require('../assets/companion/fox-v2/market-items/item-beanie.jpg'),
  'winter-scarf': require('../assets/companion/fox-v2/market-items/item-scarf.jpg'),
};

const tryOn: Record<string, 'crown' | 'beanie'> = {
  'flower-crown': 'crown',
  'moon-ribbon': 'beanie',
};

export default function MoonMarketScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const market = useMarket();
  const { width } = useWindowDimensions();
  const tile = (width - 48) / 2;
  const [selected, setSelected] = useState<MarketItem | null>(null);
  const [trying, setTrying] = useState(false);
  const worn = useSharedValue(0);
  const reduced = useReducedMotion();
  const wearStyle = useAnimatedStyle(() => ({ opacity: worn.value }));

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
    setSelected(null);
    setTrying(false);
  };

  const openTry = (item: MarketItem) => {
    if (!tryOn[item.id]) return;
    setTrying(true);
    worn.value = 0;
    worn.value = withTiming(1, { duration: reduced ? 150 : 220 });
  };

  if (trying && selected && tryOn[selected.id]) {
    const pose = tryOn[selected.id];
    return (
      <View style={[styles.screen, { backgroundColor: colors.bg }]}>
        <View style={styles.stage}>
          <FoxClip pose="idle" height={420} />
          <Animated.View style={[StyleSheet.absoluteFill, wearStyle]}>
            <FoxClip pose={pose} height={420} active={false} />
          </Animated.View>
        </View>
        <Text style={[type.title1, { color: colors.text, marginTop: space.s4 }]}>{selected.name}</Text>
        <Text style={[type.callout, { color: colors.text2, marginTop: space.s2 }]}>Preview only. Nothing is spent until you keep it.</Text>
        <View style={{ marginTop: space.s5, gap: space.s3 }}>
          <PrimaryButton label={`Keep it, ${selected.price} stones`} onPress={() => void buy(selected)} />
          <TextButton label="Back" onPress={() => setTrying(false)} />
        </View>
      </View>
    );
  }

  if (selected) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.bg }]}>
        {art[selected.id] ? (
          <Image source={art[selected.id]} style={styles.detailArt} />
        ) : (
          <View style={[styles.detailArt, { backgroundColor: colors.surface2 }]} />
        )}
        <Text style={[type.title1, { color: colors.text, marginTop: space.s4 }]}>{selected.name}</Text>
        <Text style={[type.body, { color: colors.text2, marginTop: space.s2 }]}>{selected.line}</Text>
        <Text style={[type.footnote, { color: colors.text3, marginTop: space.s3 }]}>Nothing here is sold for money.</Text>
        <View style={{ marginTop: space.s5, gap: space.s3 }}>
          {tryOn[selected.id] ? <TextButton label="Try it on" onPress={() => openTry(selected)} /> : null}
          <PrimaryButton
            label={market.ownedIds.includes(selected.id) ? 'Already kept' : `${selected.price} stones`}
            disabled={market.ownedIds.includes(selected.id)}
            onPress={() => void buy(selected)}
          />
          <TextButton label="Back" onPress={() => setSelected(null)} />
        </View>
      </View>
    );
  }

  const featured = MARKET_ITEMS[0];
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <Text style={[type.title1, { color: colors.text }]}>Moon Market</Text>
      <Text style={[type.callout, { color: colors.text2, marginTop: space.s2 }]}>
        {market.balance} stones, shared. Nothing here is sold for money.
      </Text>
      <SpringPressable onPress={() => setSelected(featured)} style={[styles.featured, { backgroundColor: colors.surface }]}>
        {art[featured.id] ? <Image source={art[featured.id]} style={styles.featuredArt} /> : null}
        <View style={{ padding: space.s4 }}>
          <Text style={[type.eyebrow, { color: colors.text3 }]}>New this week</Text>
          <Text style={[type.headline, { color: colors.text, marginTop: 4 }]}>{featured.name}</Text>
          <Text style={[type.footnote, { color: colors.text2 }]}>{featured.price} stones</Text>
        </View>
      </SpringPressable>
      <View style={styles.grid}>
        {MARKET_ITEMS.filter((item) => !item.plusOnly).slice(1).map((item) => (
          <SpringPressable key={item.id} onPress={() => setSelected(item)} style={[styles.tile, { width: tile, backgroundColor: colors.surface }]}>
            {art[item.id] ? <Image source={art[item.id]} style={{ width: tile, height: tile * 0.72 }} /> : <View style={{ height: 72, backgroundColor: colors.surface2 }} />}
            <Text style={[type.callout, { color: colors.text, padding: 10 }]}>{item.name}</Text>
            <Text style={[type.footnote, { color: colors.text3, paddingHorizontal: 10, paddingBottom: 12 }]}>
              {market.ownedIds.includes(item.id) ? 'Kept' : `${item.price} stones`}
            </Text>
          </SpringPressable>
        ))}
      </View>
      <Text style={[type.headline, { color: colors.text, marginTop: space.s6 }]}>Winter</Text>
      <Text style={[type.callout, { color: colors.text2, marginTop: space.s2 }]}>{SEASONAL_NOTE}</Text>
      <View style={styles.grid}>
        {MARKET_ITEMS.filter((item) => item.seasonal === 'winter').map((item) => (
          <SpringPressable key={item.id} onPress={() => setSelected(item)} style={[styles.tile, { width: tile, backgroundColor: colors.surface }]}>
            {art[item.id] ? <Image source={art[item.id]} style={{ width: tile, height: 90 }} /> : null}
            <Text style={[type.callout, { color: colors.text, padding: 10 }]}>{item.name}</Text>
            <Text style={[type.footnote, { color: colors.text3, paddingHorizontal: 10, paddingBottom: 12 }]}>
              {market.plus ? `${item.price} stones` : 'With Lunara Plus'}
            </Text>
          </SpringPressable>
        ))}
      </View>
      <View style={{ height: 120 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.s4, paddingTop: 64 },
  screen: { flex: 1, padding: space.s5, paddingTop: 56 },
  featured: { marginTop: space.s4, borderRadius: 24, overflow: 'hidden' },
  featuredArt: { width: '100%', height: 160 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: space.s4 },
  tile: { borderRadius: 20, overflow: 'hidden' },
  detailArt: { width: '100%', height: 240, borderRadius: 24 },
  stage: { borderRadius: 28, overflow: 'hidden', backgroundColor: '#2A1043' },
});
