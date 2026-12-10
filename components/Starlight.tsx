import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Canvas, Group, Path, Skia } from '@shopify/react-native-skia';
import Animated, { useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { gold, starPath } from '@/constants/theme';

const star = Skia.Path.MakeFromSVGString(starPath);

/** At most six faint 4-point stars. One may breathe. Gold only, and only on royal surfaces. */
export function Starlight({ live = false, count = 4 }: { live?: boolean; count?: number }) {
  const reduced = useReducedMotion();
  const breath = useSharedValue(0.55);
  useEffect(() => {
    if (reduced || !live) {
      breath.value = 0.7;
      return;
    }
    breath.value = withRepeat(withTiming(1, { duration: 2400 }), -1, true);
  }, [breath, live, reduced]);
  const spots = [
    { x: 28, y: 22, s: 0.35 },
    { x: 210, y: 36, s: 0.28 },
    { x: 300, y: 80, s: 0.42 },
    { x: 70, y: 120, s: 0.24 },
    { x: 250, y: 160, s: 0.32 },
    { x: 140, y: 48, s: 0.3 },
  ].slice(0, Math.min(6, count));
  if (!star) return null;
  return (
    <Animated.View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Canvas style={StyleSheet.absoluteFill}>
        {spots.map((spot, index) => (
          <Group key={index} transform={[{ translateX: spot.x }, { translateY: spot.y }, { scale: spot.s }]}>
            <Path path={star} color={gold.candle} opacity={index === 0 && live && !reduced ? 0.7 : 0.4} />
          </Group>
        ))}
      </Canvas>
    </Animated.View>
  );
}
