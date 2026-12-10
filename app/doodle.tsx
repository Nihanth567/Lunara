import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Canvas, Path, Skia, useCanvasRef } from '@shopify/react-native-skia';
import { type } from '@/constants/type';
import { night, partnerColors, space, useTheme } from '@/constants/theme';
import { PrimaryButton, TextButton } from '@/components/ui/Chrome';
import { SpringPressable } from '@/components/SpringPressable';
import { haptic } from '@/lib/haptics';
import { useLaunch } from '@/hooks/useLaunch';
import { useApp } from '@/context/AppContext';
import { updateWidgetDoodle } from '@/lib/widget';

interface Point { x: number; y: number }
interface Stroke { color: string; points: Point[] }

const INKS = [night.ink, partnerColors[0].day, partnerColors[1].day, partnerColors[2].day, night.accent];

export default function DoodleScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const launch = useLaunch();
  const { user } = useApp();
  const canvasRef = useCanvasRef();
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [ink, setInk] = useState(INKS[0]);
  const [live, setLive] = useState<Point[]>([]);

  const pathFor = (points: Point[]) => {
    const path = Skia.Path.Make();
    points.forEach((point, index) => {
      if (index === 0) path.moveTo(point.x, point.y);
      else path.lineTo(point.x, point.y);
    });
    return path;
  };

  const send = async () => {
    if (strokes.length === 0) return;
    const png = canvasRef.current?.makeImageSnapshot()?.encodeToBytes();
    const ok = await launch.addDoodle(user?.name || 'You', png);
    if (!ok) return;
    updateWidgetDoodle();
    haptic.success();
    Alert.alert('Sent.', 'It is on their home screen, and in Memories.');
    router.back();
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[type.title1, { color: colors.text }]}>A doodle</Text>
      <Text style={[type.callout, { color: colors.text2 }]}>For their home screen. Yours to keep, too.</Text>
      <View
        style={[styles.canvas, { backgroundColor: colors.surface }]}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={(event) => setLive([{ x: event.nativeEvent.locationX, y: event.nativeEvent.locationY }])}
        onResponderMove={(event) => setLive((points) => [...points, { x: event.nativeEvent.locationX, y: event.nativeEvent.locationY }])}
        onResponderRelease={() => {
          if (live.length > 1) setStrokes((rows) => [...rows, { color: ink, points: live }]);
          setLive([]);
        }}
      >
        <Canvas ref={canvasRef} style={StyleSheet.absoluteFill}>
          {strokes.map((stroke, index) => (
            <Path key={index} path={pathFor(stroke.points)} color={stroke.color} style="stroke" strokeWidth={3} strokeCap="round" />
          ))}
          {live.length > 1 ? <Path path={pathFor(live)} color={ink} style="stroke" strokeWidth={3} strokeCap="round" /> : null}
        </Canvas>
      </View>
      <View style={styles.inks}>
        {INKS.map((color) => (
          <SpringPressable
            key={color}
            onPress={() => setInk(color)}
            haptic="selection"
            accessibilityLabel="Ink color"
            style={[styles.ink, { backgroundColor: color, borderColor: ink === color ? colors.text : colors.line }]}
          >
            <View />
          </SpringPressable>
        ))}
      </View>
      <View style={styles.row}>
        <TextButton label="Undo" onPress={() => setStrokes((rows) => rows.slice(0, -1))} />
        <TextButton label="Clear" onPress={() => setStrokes([])} />
      </View>
      <PrimaryButton label="Send" onPress={() => void send()} disabled={strokes.length === 0} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s5, paddingTop: 64, gap: space.s3 },
  canvas: { height: 280, borderRadius: 24, overflow: 'hidden' },
  inks: { flexDirection: 'row', gap: space.s3 },
  ink: { width: 32, height: 32, borderRadius: 16, borderWidth: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
});
