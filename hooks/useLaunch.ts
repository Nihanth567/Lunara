import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';
import { writeSharedDoodle } from '@/lib/widgetImage';
import { coupleQuestionNight, soloCanAttach, soloReveal, type SoloAnswer } from '@/lib/questionNight';
import { activeMood, type Mood, type StoredMood } from '@/lib/moodWeather';
import { doodleSendAllowed } from '@/lib/doodleAccess';

const SOLO_KEY = 'lunara_solo_answer_v1';
const MOOD_KEY = 'lunara_mood_v1';
const DOODLE_KEY = 'lunara_doodles_v1';
const DOODLE_SENDS = 'lunara_doodle_sends_v1';
const CUSTOM_KEY = 'lunara_custom_question_v1';
const PARTNER_OFFSET = 'lunara_partner_offset_v1';
const MOOD_PUSH = 'lunara_mood_push_v1';
const QUESTION_DAY = 'lunara_question_weekday_v1';

export interface DoodleRecord {
  id: string;
  at: string;
  fromName: string;
}

export function useLaunch() {
  const { couple, user } = useApp();
  const [solo, setSolo] = useState<SoloAnswer | null>(null);
  const [mood, setMoodState] = useState<StoredMood | null>(null);
  const [doodles, setDoodles] = useState<DoodleRecord[]>([]);
  const [sends, setSends] = useState<number[]>([]);
  const [custom, setCustom] = useState<{ text: string; authorName: string; night: string } | null>(null);
  const [partnerOffset, setPartnerOffset] = useState<number | null>(null);
  const [moodPush, setMoodPushState] = useState(false);
  const [questionWeekday, setQuestionWeekday] = useState(0);

  const myOffset = -new Date().getTimezoneOffset();
  const night = coupleQuestionNight(Date.now(), myOffset, partnerOffset);

  const reload = useCallback(async () => {
    const rows = await AsyncStorage.multiGet([
      SOLO_KEY,
      MOOD_KEY,
      DOODLE_KEY,
      DOODLE_SENDS,
      CUSTOM_KEY,
      PARTNER_OFFSET,
      MOOD_PUSH,
      QUESTION_DAY,
    ]);
    const map = Object.fromEntries(rows);
    if (map[SOLO_KEY]) setSolo(JSON.parse(map[SOLO_KEY]) as SoloAnswer);
    if (map[MOOD_KEY]) setMoodState(JSON.parse(map[MOOD_KEY]) as StoredMood);
    if (map[DOODLE_KEY]) setDoodles(JSON.parse(map[DOODLE_KEY]) as DoodleRecord[]);
    if (map[DOODLE_SENDS]) setSends(JSON.parse(map[DOODLE_SENDS]) as number[]);
    if (map[CUSTOM_KEY]) setCustom(JSON.parse(map[CUSTOM_KEY]) as { text: string; authorName: string; night: string });
    if (map[PARTNER_OFFSET]) setPartnerOffset(Number(map[PARTNER_OFFSET]));
    if (map[MOOD_PUSH]) setMoodPushState(map[MOOD_PUSH] === '1');
    if (map[QUESTION_DAY]) setQuestionWeekday(Number(map[QUESTION_DAY]));
    if (couple?.isDemoMode && !map[MOOD_KEY]) {
      const seeded: StoredMood = { mood: 'rain', night, note: 'A quiet day.' };
      setMoodState(seeded);
      await AsyncStorage.setItem(MOOD_KEY, JSON.stringify(seeded));
    }
    if (couple?.isDemoMode && !map[CUSTOM_KEY]) {
      const seeded = { text: 'What should we cook together this week?', authorName: couple.partnerName || 'Luna', night };
      setCustom(seeded);
      await AsyncStorage.setItem(CUSTOM_KEY, JSON.stringify(seeded));
    }
    if (couple?.isDemoMode && !map[DOODLE_KEY]) {
      const seeded = [{ id: 'demo-doodle', at: new Date().toISOString(), fromName: couple.partnerName || 'Luna' }];
      setDoodles(seeded);
      await AsyncStorage.setItem(DOODLE_KEY, JSON.stringify(seeded));
    }
  }, [couple?.isDemoMode, couple?.partnerName, night]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const attached = soloCanAttach(solo, Date.now());
  const reveal = soloReveal({ solo, nowUtcMs: Date.now(), partnerAnswered: false });

  async function saveSolo(answer: SoloAnswer) {
    setSolo(answer);
    await AsyncStorage.setItem(SOLO_KEY, JSON.stringify(answer));
  }

  async function saveMood(next: Mood, note: string) {
    const stored: StoredMood = { mood: next, night, note: note.slice(0, 80) };
    setMoodState(stored);
    await AsyncStorage.setItem(MOOD_KEY, JSON.stringify(stored));
  }

  async function saveCustom(text: string, authorName: string) {
    const stored = { text, authorName, night };
    setCustom(stored);
    await AsyncStorage.setItem(CUSTOM_KEY, JSON.stringify(stored));
  }

  async function addDoodle(fromName: string, png?: Uint8Array | null) {
    if (!doodleSendAllowed(sends, Date.now())) return false;
    const nextSends = [...sends, Date.now()];
    const next = [{ id: `doodle-${Date.now()}`, at: new Date().toISOString(), fromName }, ...doodles];
    setSends(nextSends);
    setDoodles(next);
    await AsyncStorage.setItem(DOODLE_SENDS, JSON.stringify(nextSends));
    await AsyncStorage.setItem(DOODLE_KEY, JSON.stringify(next));
    if (png && png.byteLength > 0) writeSharedDoodle(png);
    if (couple && user && !couple.isDemoMode && png && png.byteLength > 0) {
      const path = `${couple.id}/${user.id}/${next[0].id}.png`;
      await supabase.storage.from('doodles').upload(path, png, { contentType: 'image/png', upsert: true }).then(() => undefined, () => undefined);
      await supabase.rpc('send_doodle', { p_path: path }).then(() => undefined, () => undefined);
    }
    return true;
  }

  async function setMoodPush(on: boolean) {
    setMoodPushState(on);
    await AsyncStorage.setItem(MOOD_PUSH, on ? '1' : '0');
  }

  async function setWeekday(day: number) {
    setQuestionWeekday(day);
    await AsyncStorage.setItem(QUESTION_DAY, String(day));
  }

  return {
    night,
    myOffset,
    solo: attached ? solo : null,
    soloExpired: Boolean(solo) && !attached,
    revealReady: reveal.reveal,
    mood: activeMood(mood, night),
    saveMood,
    saveSolo,
    custom: custom && custom.night === night ? custom : null,
    saveCustom,
    doodles,
    addDoodle,
    moodPush,
    setMoodPush,
    questionWeekday,
    setWeekday,
  };
}
