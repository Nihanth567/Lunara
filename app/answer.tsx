import React, { useRef, useState } from 'react';
import { Alert, Image, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { maxFontScale, type } from '@/constants/type';
import { kindColor, radius, space, useTheme } from '@/constants/theme';
import { FoxClip } from '@/components/fox/FoxClip';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';
import { SpringPressable } from '@/components/SpringPressable';
import { VoiceNoteRecorder } from '@/components/VoiceNoteRecorder';
import { haptic } from '@/lib/haptics';
import { useTonight } from '@/hooks/useTonight';
import { useApp } from '@/context/AppContext';
import { ANSWER_MAX, VOICE_SECONDS_FREE, VOICE_SECONDS_PLUS } from '@/lib/questions';
import { askWithReason } from '@/lib/permissions';
import { uploadAnswerPhoto } from '@/lib/dropMedia';
import { uploadVoiceNote } from '@/lib/voiceNotes';
import { isPro } from '@/lib/entitlements';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AnswerSheet() {
  const { colors } = useTheme();
  const router = useRouter();
  const tonight = useTonight();
  const { couple, user, submitTodayEntry, updateTodayEntry, ritualDate } = useApp();
  const cameraRef = useRef<CameraView>(null);
  const [text, setText] = useState(tonight.mine);
  const [photo, setPhoto] = useState<string | null>(null);
  const [voice, setVoice] = useState<string | null>(null);
  const [voiceMs, setVoiceMs] = useState<number | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const kind = kindColor[tonight.kind];
  const left = ANSWER_MAX - text.length;
  const plus = isPro(couple);
  const voiceCap = plus ? VOICE_SECONDS_PLUS : VOICE_SECONDS_FREE;
  const canSeal = Boolean(text.trim() || photo || voice);

  const ensureCamera = () => askWithReason({
    check: Camera.getCameraPermissionsAsync,
    request: Camera.requestCameraPermissionsAsync,
    title: 'A photo with your answer?',
    reason: 'The camera is only used when you add a picture to tonight.',
    allowLabel: 'Use the camera',
    blocked: {
      title: 'The camera is off',
      body: 'You can turn it on in Settings, or pick a photo you already have.',
    },
  });

  const shoot = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('The camera is on your phone.', 'You can still write the line here.');
      return;
    }
    const allowed = await ensureCamera();
    if (!allowed) return;
    setCameraOn(true);
  };

  const take = async () => {
    if (!ready) return;
    try {
      const picture = await cameraRef.current?.takePictureAsync({ quality: 0.55 });
      if (picture?.uri) {
        haptic.tap();
        setPhoto(picture.uri);
        setCameraOn(false);
      }
    } catch {
      haptic.error();
      Alert.alert('The camera missed that.', 'Try once more, or pick a photo you already have.');
    }
  };

  const library = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Photos are on your phone.', 'You can still write the line here.');
      return;
    }
    const allowed = await askWithReason({
      check: () => ImagePicker.getMediaLibraryPermissionsAsync(),
      request: () => ImagePicker.requestMediaLibraryPermissionsAsync(),
      title: 'Choose a photo you already have?',
      reason: 'Nothing leaves your library until you seal tonight.',
      allowLabel: 'Open photos',
      blocked: {
        title: 'Photos are off',
        body: 'You can turn access on in Settings, or take a new photo instead.',
      },
    });
    if (!allowed) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.55 });
    if (!result.canceled && result.assets[0]?.uri) setPhoto(result.assets[0].uri);
  };

  const seal = async (includePhoto: boolean) => {
    if (!canSeal || busy) return;
    setBusy(true);
    try {
      haptic.seal();
      let voicePath = voice;
      if (voicePath && couple && user && !couple.isDemoMode) {
        voicePath = await uploadVoiceNote({
          coupleId: couple.id,
          date: ritualDate,
          userId: user.id,
          slot: 'answer',
          localUri: voicePath,
        });
      }
      await submitTodayEntry({
        promptKey: tonight.prompt.key,
        answer: text.trim().slice(0, ANSWER_MAX),
        grateful: text.trim().slice(0, ANSWER_MAX),
        answerVoice: voicePath,
        answerVoiceDurationMs: voiceMs,
        answerPhoto: couple?.isDemoMode && includePhoto ? photo : null,
      });
      if (includePhoto && photo && couple && !couple.isDemoMode) {
        try {
          const path = await uploadAnswerPhoto({ coupleId: couple.id, date: ritualDate, localUri: photo });
          await updateTodayEntry({ answerPhoto: path });
        } catch {
          haptic.error();
          setBusy(false);
          Alert.alert(
            'The photo did not upload.',
            'Your words are sealed. Try the photo again?',
            [
              { text: 'Send without it', style: 'cancel' },
              { text: 'Retry photo', onPress: () => void seal(true) },
            ],
          );
          return;
        }
      }
      haptic.settle();
      await AsyncStorage.setItem('lunara_solo_answer_v1', JSON.stringify({
        userId: user?.id ?? 'me',
        nightDate: ritualDate,
        promptKey: tonight.prompt.key,
        answer: text.trim().slice(0, ANSWER_MAX),
        createdAt: Date.now(),
        offsetMinutes: -new Date().getTimezoneOffset(),
      }));
      router.back();
    } catch (error) {
      haptic.error();
      Alert.alert("That didn't send.", error instanceof Error ? error.message : "It's saved here, so try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  if (cameraOn) {
    return (
      <View style={styles.camera}>
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="front" mode="picture" onCameraReady={() => setReady(true)} />
        <View style={styles.cameraBar}>
          <TextButton label="Close" onPress={() => setCameraOn(false)} />
          <PrimaryButton label="Take photo" onPress={() => void take()} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <View style={styles.fox}>
        <FoxClip pose="curious" height={160} />
      </View>
      <Text style={[type.eyebrow, { color: kind.text }]}>{kind.label}</Text>
      <Text style={[type.words, { color: colors.text, marginTop: space.s2 }]} maxFontSizeMultiplier={maxFontScale}>
        {tonight.prompt.text}
      </Text>
      <TextInput
        value={text}
        onChangeText={(value) => setText(value.slice(0, ANSWER_MAX))}
        placeholder={tonight.placeholder}
        placeholderTextColor={colors.text3}
        multiline
        autoFocus
        style={[type.body, styles.input, { color: colors.text, backgroundColor: colors.surface2 }]}
        maxFontSizeMultiplier={maxFontScale}
      />
      {text.length >= 240 ? (
        <Text style={[type.footnote, { color: colors.text2 }]}>{left} left</Text>
      ) : null}
      {photo ? (
        <View style={styles.thumbRow}>
          <Image source={{ uri: photo }} style={styles.thumb} />
          <TextButton label="Remove" onPress={() => setPhoto(null)} />
        </View>
      ) : null}
      <View style={styles.tools}>
        <SpringPressable onPress={() => void shoot()} style={[styles.tool, { backgroundColor: colors.surface2 }]}>
          <Text style={[type.callout, { color: colors.text }]}>Camera</Text>
        </SpringPressable>
        <SpringPressable onPress={() => void library()} style={[styles.tool, { backgroundColor: colors.surface2 }]}>
          <Text style={[type.callout, { color: colors.text }]}>Photos</Text>
        </SpringPressable>
      </View>
      <VoiceNoteRecorder
        value={voice}
        durationMs={voiceMs}
        color={colors.accent}
        maxSeconds={voiceCap}
        onRecorded={async (uri, ms) => {
          setVoice(uri);
          setVoiceMs(ms);
        }}
        onDelete={() => {
          setVoice(null);
          setVoiceMs(null);
        }}
      />
      <Text style={[type.footnote, { color: colors.text3 }]}>
        {plus ? 'Voice notes can run for 60 seconds.' : 'Voice notes can run for 15 seconds.'}
      </Text>
      <PrimaryButton label="Seal" onPress={() => void seal(true)} disabled={!canSeal || busy} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: space.s8, gap: space.s4 },
  fox: { borderRadius: 28, overflow: 'hidden', backgroundColor: '#2A1043' },
  input: {
    minHeight: 120,
    borderRadius: radius.input,
    padding: space.s4,
    textAlignVertical: 'top',
  },
  tools: { flexDirection: 'row', gap: space.s3 },
  tool: { minHeight: 44, borderRadius: radius.chip, paddingHorizontal: space.s4, justifyContent: 'center' },
  thumbRow: { flexDirection: 'row', alignItems: 'center', gap: space.s3 },
  thumb: { width: 72, height: 72, borderRadius: radius.chip },
  camera: { flex: 1 },
  cameraBar: { position: 'absolute', left: 20, right: 20, bottom: 40, gap: 12 },
});
