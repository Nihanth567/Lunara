import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { StarField } from '@/components/StarField';
import { SpringPressable } from '@/components/SpringPressable';
import { HoldToHug } from '@/components/HoldToHug';
import { EmptyState } from '@/components/EmptyState';
import { useApp } from '@/context/AppContext';
import { dropImageUrl } from '@/lib/dropMedia';
import { canDeleteDrop, type DropRecord } from '@/lib/drops';
import { haptic } from '@/lib/haptics';
import { gradients, palette, tint } from '@/constants/colors';
import { radius, space } from '@/constants/tokens';
import { type as text } from '@/constants/typography';

/**
 * `lunara://drops` — the widget opens here. A short history of photos, notes,
 * and hugs, newest first. Ritual nights stay in Moments.
 */
export default function DropsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { drops, user, sendDrop, deleteDrop } = useApp();
  const [hugging, setHugging] = useState(false);

  const hug = async () => {
    if (hugging) return;
    setHugging(true);
    try {
      await sendDrop({ kind: 'hug' });
      haptic.success();
    } catch (error) {
      haptic.error();
      Alert.alert('The hug didn’t send', error instanceof Error ? error.message : 'Try again in a moment.');
    } finally {
      setHugging(false);
    }
  };

  const remove = (drop: DropRecord) => {
    Alert.alert('Take this back?', 'It leaves their home screen the next time Lunara opens.', [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteDrop(drop.id).catch((error) => {
            haptic.error();
            Alert.alert('Couldn’t delete that', error instanceof Error ? error.message : 'Try again.');
          });
        },
      },
    ]);
  };

  return (
    <LinearGradient colors={gradients.screen} style={styles.screen}>
      <StarField />
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 32,
          paddingHorizontal: space.xl,
          gap: space.lg,
        }}
      >
        <View style={styles.header}>
          <SpringPressable onPress={() => router.back()} scaleTo={0.92} accessibilityLabel="Back" style={styles.back}>
            <Ionicons name="chevron-back" size={22} color={palette.content[0]} />
          </SpringPressable>
          <Text style={styles.title}>For each other</Text>
        </View>
        <Text style={styles.lede}>A photo or a note, on their home screen. Fast, and only between you.</Text>
        <SpringPressable style={styles.camera} scaleTo={0.98} onPress={() => router.push('/drop' as never)}>
          <Ionicons name="camera" size={18} color={palette.ink[0]} />
          <Text style={styles.cameraText}>Snap something</Text>
        </SpringPressable>
        <HoldToHug onComplete={() => void hug()} disabled={hugging} />

        {drops.length === 0 ? (
          <EmptyState
            title="Nothing sent yet"
            body="The first photo shows up here, and on their home screen."
          />
        ) : (
          drops.map((drop) => (
            <DropRow
              key={drop.id}
              drop={drop}
              mine={drop.fromUserId === user?.id}
              canDelete={user ? canDeleteDrop({ viewerId: user.id, authorId: drop.fromUserId }) : false}
              onDelete={() => remove(drop)}
            />
          ))
        )}
      </ScrollView>
    </LinearGradient>
  );
}

function DropRow({
  drop,
  mine,
  canDelete,
  onDelete,
}: {
  drop: DropRecord;
  mine: boolean;
  canDelete: boolean;
  onDelete: () => void;
}) {
  const [uri, setUri] = useState<string | null>(drop.kind === 'photo' ? null : null);

  useEffect(() => {
    if (drop.kind !== 'photo' || !drop.storagePath) return;
    let alive = true;
    dropImageUrl(drop.storagePath).then((url) => {
      if (alive) setUri(url);
    });
    return () => {
      alive = false;
    };
  }, [drop.kind, drop.storagePath]);

  const who = mine ? 'You' : 'Them';
  return (
    <View style={styles.card}>
      {drop.kind === 'photo' && uri ? (
        <Image source={{ uri }} style={styles.photo} contentFit="cover" />
      ) : null}
      <View style={styles.cardBody}>
        <Text style={styles.who}>{drop.kind === 'hug' ? `${who} sent a hug` : who}</Text>
        {drop.kind === 'hug' ? (
          <Text style={styles.caption}>A hug</Text>
        ) : drop.caption ? (
          <Text style={styles.caption}>{drop.caption}</Text>
        ) : (
          <Text style={styles.caption}>A photo</Text>
        )}
        {canDelete ? (
          <SpringPressable onPress={onDelete} feedback="highlight" style={styles.delete}>
            <Text style={styles.deleteText}>Delete</Text>
          </SpringPressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  back: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tint.cream(0.08),
  },
  title: { ...text.title, color: palette.content[0] },
  lede: { ...text.body, color: palette.content[1] },
  camera: {
    minHeight: 52,
    borderRadius: radius.full,
    backgroundColor: palette.accent.glow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  cameraText: { ...text.label, color: palette.ink[0] },
  card: {
    backgroundColor: palette.ink[2],
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: tint.cream(0.08),
  },
  photo: { width: '100%', aspectRatio: 1 },
  cardBody: { padding: space.lg, gap: 4 },
  who: { ...text.caption, color: palette.content[2] },
  caption: { ...text.prose, color: palette.content[0] },
  delete: { alignSelf: 'flex-start', paddingVertical: space.sm },
  deleteText: { ...text.callout, color: palette.accent.danger },
});
