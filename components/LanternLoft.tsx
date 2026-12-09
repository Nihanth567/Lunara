import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PixelSprite } from '@/components/PixelSprite';
import { ART } from '@/lib/artManifest';
import { foxStage } from '@/lib/foxStage';
import { lanternsLit, type NightCards } from '@/lib/loft';
import { glowMeter } from '@/lib/economy';
import { PIXEL_HEX } from '@/lib/pixelPalette';
import { type as text } from '@/constants/typography';

interface Props {
  sharedNights: number;
  night: NightCards | null;
  walking: boolean;
  partnerNote: string | null;
  foxName: string;
  onLanterns: () => void;
  onMail: () => void;
  onFox: () => void;
  onPostcard?: () => void;
  onPromises?: () => void;
  postcardWaiting?: boolean;
  coupleId?: string;
}

/**
 * The attic, opened first. Tonight's lanterns and the latest note are
 * visible without another tap. Placeholder sprites only.
 */
export function LanternLoft({
  sharedNights,
  night,
  walking,
  partnerNote,
  foxName,
  onLanterns,
  onMail,
  onFox,
  onPostcard,
  onPromises,
  postcardWaiting,
  coupleId,
}: Props) {
  const [named, setNamed] = useState(foxName);
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  useEffect(() => {
    AsyncStorage.getItem('lunara_fox_name_v1')
      .then((value) => {
        if (value?.trim()) setNamed(value.trim());
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (!coupleId) return;
    AsyncStorage.getItem(`lunara_postcard_opened:${coupleId}`)
      .then((value) => setOpenedOn(value))
      .catch(() => {});
  }, [coupleId]);
  const stage = foxStage(sharedNights);
  const pose = walking ? 'walk' : stage.id === 'egg' ? 'idle' : 'idle';
  const fox = ART.fox(stage.id, walking ? 'walk' : 'nap') ?? ART.fox('kit', 'idle');
  const lit = new Set(lanternsLit(night));
  const moon = ART.prop('moon');
  const moth = ART.prop('moth');

  return (
    <View style={[styles.room, { backgroundColor: PIXEL_HEX[2] }]} accessibilityLabel="The Lantern Loft">
      <View style={styles.sky}>
        {moon ? <PixelSprite grid={moon} scale={3} /> : null}
        <Text style={styles.loftName}>Our Loft</Text>
      </View>
      <Text style={styles.status}>
        {walking
          ? `${named} is out walking.`
          : stage.id === 'egg'
            ? `${named} is still an egg.`
            : `${named} is here. ${stage.label}.`}
      </Text>
      <Text
        style={styles.foxHit}
        onPress={onFox}
        accessibilityRole="button"
        accessibilityLabel={`${named}, ${stage.label}`}
      >
        {fox ? <PixelSprite grid={fox} /> : null}
      </Text>
      <View style={styles.sill}>
        {(['grateful', 'cute', 'grow'] as const).map((card) => {
          const sprite = ART.prop(lit.has(card) ? 'lantern' : 'lantern-off');
          return (
            <Text
              key={card}
              onPress={onLanterns}
              accessibilityRole="button"
              accessibilityLabel={`${card} lantern, ${lit.has(card) ? 'lit' : 'dark'}`}
            >
              {sprite ? <PixelSprite grid={sprite} scale={3} /> : null}
            </Text>
          );
        })}
      </View>
      <Text style={styles.glow}>Glow {glowMeter(sharedNights)}</Text>
      {postcardWaiting && onPostcard && openedOn == null ? (
        <Text style={styles.mail} onPress={onPostcard} accessibilityRole="button">
          <Text style={styles.mailText}>A postcard is waiting from last night.</Text>
        </Text>
      ) : null}
      {onPromises ? (
        <Text style={styles.mail} onPress={onPromises} accessibilityRole="button">
          <Text style={styles.mailText}>Promises</Text>
        </Text>
      ) : null}
      <Text style={styles.mail} onPress={onMail} accessibilityRole="button">
        {moth ? <PixelSprite grid={moth} scale={3} /> : null}
        <Text style={styles.mailText}>{partnerNote ? partnerNote : 'No new note.'}</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  room: {
    borderRadius: 20,
    borderWidth: 3,
    borderColor: PIXEL_HEX[1],
    padding: 12,
    gap: 8,
  },
  sky: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  loftName: { fontFamily: 'PressStart2P_400Regular', fontSize: 10, color: PIXEL_HEX[4], flex: 1, marginLeft: 8 },
  status: { ...text.callout, color: PIXEL_HEX[4] },
  foxHit: { alignSelf: 'center' },
  sill: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end' },
  glow: { ...text.caption, color: PIXEL_HEX[5] },
  mail: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mailText: { ...text.callout, color: PIXEL_HEX[4], flex: 1 },
});
