import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';
import { isPro } from '@/lib/entitlements';
import {
  DEMO_STARTING_STONES,
  earnedStones,
  grantsForNights,
  marketBalance,
  marketItem,
  placementLine,
  purchaseItem,
  type MarketPurchase,
} from '@/lib/moonMarket';

const PURCHASES_KEY = 'lunara_market_purchases_v1';
const SEEN_KEY = 'lunara_market_seen_v1';
const ARRIVE_KEY = 'lunara_market_arrive_v1';

interface RemotePurchase {
  item_id: string;
  by: string;
  at: string;
}

export function useMarket() {
  const { couple, user, entries } = useApp();
  const demo = Boolean(couple?.isDemoMode);
  const [owned, setOwned] = useState<MarketPurchase[]>([]);
  const [remoteBalance, setRemoteBalance] = useState<number | null>(null);
  const [remoteBuys, setRemoteBuys] = useState<RemotePurchase[]>([]);
  const [seen, setSeen] = useState<string | null>(null);
  const [arrive, setArrive] = useState<string | null>(null);
  const plus = isPro(couple);

  const reload = useCallback(async () => {
    if (!couple) return;
    const storedSeen = await AsyncStorage.getItem(`${SEEN_KEY}:${couple.id}`);
    setSeen(storedSeen);
    const arriving = await AsyncStorage.getItem(`${ARRIVE_KEY}:${couple.id}`);
    setArrive(arriving);
    if (demo) {
      const raw = await AsyncStorage.getItem(`${PURCHASES_KEY}:${couple.id}`);
      setOwned(raw ? JSON.parse(raw) as MarketPurchase[] : []);
      return;
    }
    const { data, error } = await supabase.rpc('market_state');
    if (error || !data || typeof data !== 'object') return;
    const body = data as { balance?: number; purchases?: RemotePurchase[] };
    setRemoteBalance(typeof body.balance === 'number' ? body.balance : 0);
    const purchases = Array.isArray(body.purchases) ? body.purchases : [];
    setRemoteBuys(purchases);
    setOwned(purchases.map((purchase) => ({
      itemId: purchase.item_id,
      price: marketItem(purchase.item_id)?.price ?? 0,
    })));
  }, [couple, demo]);

  useEffect(() => {
    void reload();
  }, [reload, entries.length]);

  const earned = earnedStones(grantsForNights(entries.map((entry) => ({
    date: entry.date,
    bothAnswered: entry.submitted && entry.partnerSubmitted,
  }))));
  const balance = demo
    ? marketBalance({
      earned,
      spent: owned.reduce((sum, purchase) => sum + purchase.price, 0),
      demoBonus: DEMO_STARTING_STONES,
    })
    : remoteBalance ?? 0;

  const latestOther = remoteBuys.find((purchase) => purchase.by && purchase.by !== user?.id);
  const notice = latestOther && seen !== `${latestOther.item_id}:${latestOther.at}`
    ? placementLine(couple?.partnerName || 'Your partner', latestOther.item_id)
    : null;

  async function buy(itemId: string) {
    if (!couple) return { ok: false as const, reason: 'unknown' as const };
    if (demo) {
      const result = purchaseItem({ itemId, purchases: owned, balance, isPlus: plus });
      if (!result.ok || result.already) return result;
      setOwned(result.purchases);
      await AsyncStorage.setItem(`${PURCHASES_KEY}:${couple.id}`, JSON.stringify(result.purchases));
      await AsyncStorage.setItem(`${ARRIVE_KEY}:${couple.id}`, itemId);
      setArrive(itemId);
      return result;
    }
    const { data, error } = await supabase.rpc('purchase_market_item', { p_item_id: itemId });
    if (error) return { ok: false as const, reason: 'unknown' as const };
    const body = data as { ok?: boolean; reason?: 'unknown' | 'short' | 'plus'; already?: boolean };
    await AsyncStorage.setItem(`${ARRIVE_KEY}:${couple.id}`, itemId);
    setArrive(itemId);
    await reload();
    if (!body?.ok) return { ok: false as const, reason: body?.reason ?? 'unknown' };
    return { ok: true as const, already: Boolean(body.already) };
  }

  async function dismissNotice() {
    if (!couple || !latestOther) return;
    const key = `${latestOther.item_id}:${latestOther.at}`;
    setSeen(key);
    await AsyncStorage.setItem(`${SEEN_KEY}:${couple.id}`, key);
  }

  async function clearArrive() {
    if (!couple) return;
    setArrive(null);
    await AsyncStorage.removeItem(`${ARRIVE_KEY}:${couple.id}`);
  }

  return {
    balance,
    ownedIds: owned.map((purchase) => purchase.itemId),
    plus,
    notice,
    arrive,
    buy,
    dismissNotice,
    clearArrive,
    reload,
  };
}
