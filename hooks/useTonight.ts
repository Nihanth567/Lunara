import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from '@/context/AppContext';
import { isPartnerJoined } from '@/lib/partner';
import { isFullMoon } from '@/lib/moonPhase';
import {
  ANSWER_PLACEHOLDER,
  findPrompt,
  tonightQuestion,
  type MoreOf,
  type Prompt,
  type QuestionKind,
} from '@/lib/questions';
import { tonightState, type TonightState } from '@/lib/tonightState';
import { mondayOf } from '@/lib/stones';

const MORE_KEY = 'lunara_more_of_v1';
const SINCE_KEY = 'lunara_together_since_v1';
const OPEN_KEY = 'lunara_opened_nights_v1';
const SWAP_KEY = 'lunara_swaps_v1';

function yearsSince(since: string | null, today: string): number | null {
  if (!since || since.length < 7) return null;
  const [sy, sm, sd] = since.split('-').map(Number);
  const [ty, tm, td] = today.split('-').map(Number);
  if (!sy || !ty) return null;
  if (sm === tm && (sd || 1) === (td || 1)) return ty - sy;
  return null;
}

export function useTonight() {
  const { couple, todayEntry, entries, ritualDate, updateTodayEntry, submitTodayEntry } = useApp();
  const [moreOf, setMoreOf] = useState<MoreOf | null>(null);
  const [since, setSince] = useState<string | null>(null);
  const [openedDates, setOpenedDates] = useState<string[]>([]);
  const [swaps, setSwaps] = useState<Record<string, string>>({});

  useEffect(() => {
    void (async () => {
      const [more, together, opened, swapRaw] = await AsyncStorage.multiGet([MORE_KEY, SINCE_KEY, OPEN_KEY, SWAP_KEY]);
      if (more[1]) setMoreOf(more[1] as MoreOf);
      if (together[1]) setSince(together[1]);
      if (opened[1]) setOpenedDates(JSON.parse(opened[1]) as string[]);
      if (swapRaw[1]) setSwaps(JSON.parse(swapRaw[1]) as Record<string, string>);
    })();
  }, [ritualDate]);

  const paired = isPartnerJoined(couple);
  const shared = entries.filter((entry) => entry.submitted && entry.partnerSubmitted).length;
  const weekday = new Date(`${ritualDate}T12:00:00`).getDay();
  const prompt: Prompt = findPrompt(todayEntry?.promptKey) ?? tonightQuestion({
    coupleId: couple?.id ?? 'solo',
    weekday,
    occurrence: Math.floor(shared / 7),
    firstNight: shared === 0,
    moreOf,
    fullMoon: isFullMoon(new Date(`${ritualDate}T12:00:00Z`)),
    anniversaryYears: yearsSince(since, ritualDate),
    swappedKey: swaps[ritualDate] ?? null,
  });

  const yesterdayQuiet = (() => {
    const prev = new Date(`${ritualDate}T12:00:00`);
    prev.setDate(prev.getDate() - 1);
    const key = prev.toISOString().slice(0, 10);
    const row = entries.find((entry) => entry.date === key);
    return !row || (!row.submitted && !row.partnerSubmitted);
  })();

  const state: TonightState = tonightState({
    paired,
    mySubmitted: Boolean(todayEntry?.submitted),
    partnerSubmitted: Boolean(todayEntry?.partnerSubmitted),
    opened: openedDates.includes(ritualDate),
    quietMorning: yesterdayQuiet && !todayEntry?.submitted && !todayEntry?.partnerSubmitted,
  });

  const kind = (prompt.kind === 'special' ? 'remember' : prompt.kind) as QuestionKind;

  async function seal(answer: string) {
    await submitTodayEntry({
      promptKey: prompt.key,
      answer,
      grateful: answer,
    });
  }

  async function openTonight() {
    const next = [...new Set([...openedDates, ritualDate])];
    setOpenedDates(next);
    await AsyncStorage.setItem(OPEN_KEY, JSON.stringify(next));
    await updateTodayEntry({ opened: true });
  }

  async function rememberSwap(key: string) {
    const next = { ...swaps, [ritualDate]: key };
    setSwaps(next);
    await AsyncStorage.setItem(SWAP_KEY, JSON.stringify(next));
  }

  return {
    prompt,
    kind,
    placeholder: ANSWER_PLACEHOLDER[kind],
    state,
    paired,
    partnerName: couple?.partnerName || 'your partner',
    nights: shared,
    weekStart: mondayOf(ritualDate),
    seal,
    openTonight,
    rememberSwap,
    swapped: Boolean(swaps[ritualDate]),
    mine: todayEntry?.answer || todayEntry?.grateful || '',
    theirs: todayEntry?.partnerAnswer || todayEntry?.partnerGrateful || '',
    myReply: todayEntry?.myReaction,
    theirReply: todayEntry?.partnerReaction,
  };
}
