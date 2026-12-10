import { Easing } from 'react-native-reanimated';

/** Motion tokens from the redesign spec. Reduce Motion uses a 200 ms cross-fade instead. */
export const spring = {
  snappy: { damping: 18, stiffness: 260, mass: 1 },
  gentle: { damping: 20, stiffness: 140, mass: 1 },
  bouncy: { damping: 11, stiffness: 180, mass: 1 },
  float: { damping: 26, stiffness: 60, mass: 1.2 },
} as const;

export const ease = {
  standard: Easing.bezier(0.2, 0.8, 0.2, 1),
  exit: Easing.bezier(0.4, 0, 1, 1),
} as const;

export const dur = {
  fast: 160,
  base: 280,
  slow: 480,
  crossfade: 200,
} as const;

/** M1 press scale. Every pressable uses this. */
export const pressScale = 0.97;
