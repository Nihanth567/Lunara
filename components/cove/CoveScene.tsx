import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Rect,
  vec,
} from '@shopify/react-native-skia';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { coveSky } from '@/constants/theme';
import { moonPhaseFraction } from '@/lib/moonPhase';

export interface CoveProps {
  me: 0 | 1 | 2;
  partner: 0 | 1 | 2 | 3;
  timeOfDay: 0 | 1 | 2 | 3;
  asleep?: boolean;
  meColor: string;
  partnerColor: string;
  meFur?: number;
  partnerFur?: number;
  meThing?: number;
  partnerThing?: number;
  reveal?: boolean;
  hold?: boolean;
  reduceMotion?: boolean;
  width?: number;
  height?: number;
}

const SKY = [coveSky.dawn, coveSky.day, coveSky.dusk, coveSky.night] as const;

function lightX(slot: 'me' | 'partner', state: number, reveal: boolean): number {
  if (reveal) return slot === 'me' ? 168 : 222;
  if (slot === 'me') return state === 0 ? 92 : 120;
  if (state === 0) return 320;
  if (state === 1) return 280;
  return 250;
}

export function CoveScene({
  me,
  partner,
  timeOfDay,
  asleep = false,
  meColor,
  partnerColor,
  reveal = false,
  hold = false,
  reduceMotion,
  width = 390,
  height = 300,
}: CoveProps) {
  const reduced = useReducedMotion();
  const still = reduceMotion || reduced;
  const bob = useSharedValue(0);
  useEffect(() => {
    if (still) {
      bob.value = 0;
      return;
    }
    bob.value = withRepeat(withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [bob, still]);
  const drift = useAnimatedStyle(() => ({
    transform: [{ translateY: still ? 0 : bob.value * 2 }],
  }));

  const sky = SKY[timeOfDay] ?? coveSky.night;
  const phase = moonPhaseFraction(new Date());
  const moonShade = (phase - 0.5) * 36;
  const waterY = height * 0.62;
  const meX = lightX('me', me, reveal || hold);
  const partnerX = partner === 0 ? width + 40 : lightX('partner', partner, reveal || hold);
  const dim = asleep ? 0.45 : 1;

  return (
    <Animated.View style={[{ width, height }, drift]} accessibilityLabel="Two lights on moonlit water.">
      <Canvas style={StyleSheet.absoluteFill}>
        <Rect x={0} y={0} width={width} height={height}>
          <LinearGradient start={vec(0, 0)} end={vec(0, height)} colors={[sky[0], sky[1]]} />
        </Rect>
        <Circle cx={300} cy={70} r={22} color={timeOfDay === 1 ? '#F5EBD7' : '#F2C66D'} opacity={0.95} />
        <Circle cx={300 + moonShade} cy={70} r={22} color={sky[0]} opacity={phase < 0.5 ? 0.85 : 0.15} />
        <Rect x={0} y={waterY} width={width} height={height - waterY} color="#1C2D52" opacity={0.55} />
        <Group opacity={dim}>
          {partner > 0 ? <Light x={partnerX} y={waterY - 8} color={partnerColor} /> : null}
          <Light x={meX} y={waterY + 6} color={meColor} />
        </Group>
      </Canvas>
      {still ? <View /> : null}
    </Animated.View>
  );
}

function Light({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <Group>
      <Circle cx={x} cy={y} r={28} color={color} opacity={0.35} />
      <Circle cx={x} cy={y} r={14} color={color} />
      <Rect x={x - 0.5} y={y + 16} width={1} height={28} color={color} opacity={0.45} />
    </Group>
  );
}
