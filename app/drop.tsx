import React, { useRef, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CameraView, Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SpringPressable } from '@/components/SpringPressable';
import { LunaraButton } from '@/components/LunaraButton';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { askWithReason } from '@/lib/permissions';
import { DROP_CAPTION_MAX } from '@/lib/drops';
import { haptic } from '@/lib/haptics';
import { palette, gradients, tint } from '@/constants/colors';
import { radius, space } from '@/constants/tokens';
import { type as text } from '@/constants/typography';

/**
 * Camera first, the way Locket is. A shutter, then an optional line, then send.
 * A note and the photo library are the two other ways in, never the front door.
 */
export default function DropCaptureScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { promise } = useLocalSearchParams<{ promise?: string }>();
  const { sendDrop, couple, user } = useApp();
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<'front' | 'back'>('front');
  const [ready, setReady] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [noteMode, setNoteMode] = useState(false);
  const [sending, setSending] = useState(false);

  const ensureCamera = async () => {
    return askWithReason({
      check: Camera.getCameraPermissionsAsync,
      request: Camera.requestCameraPermissionsAsync,
      title: 'A photo, just for them?',
      reason: 'The camera is only used when you snap something for your partner’s home screen.',
      allowLabel: 'Use the camera',
      blocked: {
        title: 'The camera is off',
        body: 'You can turn it on in Settings, or send a note instead.',
      },
    });
  };

  const shoot = async () => {
    if (!ready || sending) return;
    const allowed = await ensureCamera();
    if (!allowed) return;
    try {
      const picture = await cameraRef.current?.takePictureAsync({ quality: 0.55 });
      if (picture?.uri) {
        haptic.tap();
        setPhoto(picture.uri);
      }
    } catch {
      haptic.error();
      Alert.alert('The camera missed that', 'Try once more, or pick a photo you already have.');
    }
  };

  const library = async () => {
    const allowed = await askWithReason({
      check: () => ImagePicker.getMediaLibraryPermissionsAsync(),
      request: () => ImagePicker.requestMediaLibraryPermissionsAsync(),
      title: 'Choose a photo you already have?',
      reason: 'Nothing leaves your library until you tap send.',
      allowLabel: 'Open photos',
      blocked: {
        title: 'Photos are off',
        body: 'You can turn access on in Settings, or take a new photo instead.',
      },
    });
    if (!allowed) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.55 });
    if (!result.canceled && result.assets[0]?.uri) {
      setNoteMode(false);
      setPhoto(result.assets[0].uri);
    }
  };

  const send = async () => {
    if (sending) return;
    setSending(true);
    try {
      const sent = noteMode
        ? await sendDrop({ kind: 'note', caption })
        : photo
          ? await sendDrop({ kind: 'photo', caption, localUri: photo })
          : null;
      if (!sent) return;
      if (promise && sent.kind === 'photo' && couple?.isDemoMode) {
        const key = `lunara_promises:${couple.id}`;
        const raw = await AsyncStorage.getItem(key);
        const list = raw ? JSON.parse(raw) : [];
        const next = list.map((row: { id: string; proofs?: string[]; completed?: boolean }) => {
          if (row.id !== promise) return row;
          const proofs = Array.from(new Set([...(row.proofs ?? []), user?.id ?? 'me']));
          return { ...row, proofs, completed: proofs.length >= 2 };
        });
        await AsyncStorage.setItem(key, JSON.stringify(next));
      }
      if (promise && sent.kind === 'photo' && couple && !couple.isDemoMode) {
        const { data, error } = await supabase.rpc('prove_promise', { p_promise: promise, p_drop: sent.id });
        if (error) throw new Error(error.message);
        const complete = Boolean(data && typeof data === 'object' && 'complete' in data && (data as { complete?: boolean }).complete);
        if (complete) haptic.success();
      }
      haptic.success();
      router.back();
    } catch (error) {
      haptic.error();
      Alert.alert('That didn’t send', error instanceof Error ? error.message : 'Try again in a moment.');
    } finally {
      setSending(false);
    }
  };

  const reviewing = Boolean(photo) || noteMode;

  return (
    <View style={styles.screen}>
      {!reviewing ? (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={facing}
          mode="picture"
          onCameraReady={() => setReady(true)}
        />
      ) : (
        <LinearGradient colors={gradients.screen} style={StyleSheet.absoluteFill} />
      )}

      <SpringPressable
        style={[styles.close, { top: insets.top + 12 }]}
        onPress={() => router.back()}
        scaleTo={0.92}
        accessibilityLabel="Close"
      >
        <Ionicons name="close" size={22} color={palette.content[0]} />
      </SpringPressable>

      {reviewing ? (
        <KeyboardAwareScrollViewCompat
          contentContainerStyle={[styles.review, { paddingTop: insets.top + 72, paddingBottom: insets.bottom + 24 }]}
        >
          {photo ? (
            <Image source={{ uri: photo }} style={styles.preview} contentFit="cover" />
          ) : (
            <Text style={styles.noteLead}>A short note, on their home screen.</Text>
          )}
          <TextInput
            value={caption}
            onChangeText={(value) => setCaption(value.slice(0, DROP_CAPTION_MAX))}
            placeholder={noteMode ? 'Say something small' : 'Add a line, if you want'}
            placeholderTextColor={palette.content[2]}
            style={styles.input}
            multiline
            maxLength={DROP_CAPTION_MAX}
          />
          <Text style={styles.hint}>This can show on their home screen. Ritual answers never do.</Text>
          <LunaraButton title={sending ? 'Sending…' : 'Send'} onPress={() => void send()} loading={sending} />
          <SpringPressable
            onPress={() => {
              setPhoto(null);
              setNoteMode(false);
            }}
            feedback="highlight"
            style={styles.retake}
          >
            <Text style={styles.retakeText}>{noteMode ? 'Back to the camera' : 'Retake'}</Text>
          </SpringPressable>
        </KeyboardAwareScrollViewCompat>
      ) : (
        <View style={[styles.controls, { paddingBottom: insets.bottom + 28 }]}>
          <View style={styles.row}>
            <SpringPressable onPress={() => void library()} style={styles.side} accessibilityLabel="Choose from library">
              <Ionicons name="images-outline" size={22} color={palette.content[0]} />
            </SpringPressable>
            <SpringPressable
              onPress={() => void shoot()}
              style={styles.shutter}
              accessibilityLabel="Take photo"
              scaleTo={0.94}
            >
              <View style={styles.shutterInner} />
            </SpringPressable>
            <SpringPressable
              onPress={() => setFacing((side) => (side === 'front' ? 'back' : 'front'))}
              style={styles.side}
              accessibilityLabel="Flip camera"
              haptic="selection"
            >
              <Ionicons name="camera-reverse-outline" size={24} color={palette.content[0]} />
            </SpringPressable>
          </View>
          <SpringPressable
            onPress={() => setNoteMode(true)}
            style={styles.noteLink}
            feedback="highlight"
          >
            <Text style={styles.noteLinkText}>Write a note instead</Text>
          </SpringPressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ink[0] },
  close: {
    position: 'absolute',
    left: space.lg,
    zIndex: 2,
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: 'rgba(14, 11, 20, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    gap: space.lg,
  },
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  shutter: {
    width: 78,
    height: 78,
    borderRadius: radius.full,
    borderWidth: 4,
    borderColor: palette.content[0],
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 62,
    height: 62,
    borderRadius: radius.full,
    backgroundColor: palette.content[0],
  },
  side: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteLink: { paddingVertical: space.sm },
  noteLinkText: { ...text.callout, color: palette.content[0] },
  review: { paddingHorizontal: space.xl, gap: space.lg },
  preview: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    backgroundColor: palette.ink[2],
  },
  noteLead: { ...text.heading, color: palette.content[0] },
  input: {
    ...text.prose,
    color: palette.content[0],
    minHeight: 72,
    backgroundColor: palette.ink[2],
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    padding: space.lg,
  },
  hint: { ...text.caption, color: palette.content[2] },
  retake: { alignItems: 'center', paddingVertical: space.sm },
  retakeText: { ...text.callout, color: tint.cream(0.8) },
});
