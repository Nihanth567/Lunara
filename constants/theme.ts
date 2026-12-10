import { useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Moonlit cove tokens. Components read these names and never a hex of their own.
 * The cove scene keeps a separate time-of-day palette in `coveSky`.
 */

export const space = {
  s1: 4,
  s2: 8,
  s3: 12,
  s4: 16,
  s5: 20,
  s6: 24,
  s8: 32,
  s10: 40,
  s14: 56,
} as const;

export const radius = {
  chip: 12,
  input: 16,
  card: 24,
  sheet: 32,
  full: 999,
} as const;

export interface ThemeColors {
  bg: string;
  surface: string;
  surface2: string;
  line: string;
  text: string;
  text2: string;
  text3: string;
  /** Candle gold. Only for something lit tonight. Never a button, a warning, or a price. */
  accent: string;
  link: string;
  primary: string;
  onPrimary: string;
  danger: string;
  ink: string;
  shadow: string;
}

/** Royal Purple. Signature is #4A1C6C. Gold is the only accent. */
export const royal = {
  signature: '#4A1C6C',
  royal600: '#5A2585',
  royal700: '#3E1660',
  heroDeep: '#2A1043',
  heroNight: '#1C0A30',
  soft: '#E9DDF1',
} as const;

export const gold = {
  candle: '#F2C46D',
  candleLight: '#E9B65A',
  textOnLight: '#875A12',
  deep: '#B9852F',
} as const;

export const hero = {
  gradient: ['#2A1043', '#2A1043', '#4A1C6C'] as const,
  ink: '#F7EEF2',
  ink2: '#E6D3EF',
  button: '#FFF8F4',
  buttonInk: '#3A1557',
} as const;

export const starPath = 'M12 0C12.9 7.2 16.8 11.1 24 12C16.8 12.9 12.9 16.8 12 24C11.1 16.8 7.2 12.9 0 12C7.2 11.1 11.1 7.2 12 0Z';

export const day: ThemeColors = {
  bg: '#F7F1F4',
  surface: '#FFFBFD',
  surface2: '#EEE4EC',
  line: 'rgba(74,28,108,0.10)',
  text: '#21102E',
  text2: '#55426A',
  text3: '#6E5C7C',
  accent: gold.candleLight,
  link: royal.signature,
  primary: royal.signature,
  onPrimary: '#FBF4F1',
  danger: '#7A3A4A',
  ink: '#21102E',
  shadow: 'rgba(46,16,70,0.12)',
};

export const night: ThemeColors = {
  bg: '#130A1D',
  surface: '#1E1130',
  surface2: '#180D26',
  line: 'rgba(240,225,255,0.08)',
  text: '#F7EEF2',
  text2: '#CDBAD6',
  text3: '#A08BAE',
  accent: gold.candle,
  link: gold.candle,
  primary: '#FBF4F1',
  onPrimary: '#3A1557',
  danger: '#E7C4CE',
  ink: '#F7EEF2',
  shadow: 'rgba(0,0,0,0.5)',
};

export type PartnerColorName = 'coral' | 'sea' | 'moss' | 'plum' | 'honey';

export interface PartnerColor {
  name: PartnerColorName;
  label: string;
  day: string;
  dayText: string;
  night: string;
}

export const partnerColors: PartnerColor[] = [
  { name: 'plum', label: 'Plum', day: '#E9DDF1', dayText: '#4A1C6C', night: '#E9DDF1' },
  { name: 'coral', label: 'Ember', day: '#F4D9C6', dayText: '#7A3A1E', night: '#F4D9C6' },
  { name: 'sea', label: 'Lilac', day: '#CDBAD6', dayText: '#55426A', night: '#CDBAD6' },
  { name: 'moss', label: 'Soft', day: '#EEE4EC', dayText: '#55426A', night: '#A08BAE' },
  { name: 'honey', label: 'Candle', day: '#E9B65A', dayText: '#875A12', night: '#F2C46D' },
];

export function partnerColor(name: string | null | undefined): PartnerColor {
  return partnerColors.find((color) => color.name === name) ?? partnerColors[0];
}

export function nextPartnerColor(taken: string | null | undefined): PartnerColor {
  return partnerColors.find((color) => color.name !== taken) ?? partnerColors[1];
}

export type QuestionKind =
  | 'good_news'
  | 'thank_you'
  | 'snapshot'
  | 'play'
  | 'plans'
  | 'remember'
  | 'check_in';

export const kindColor: Record<QuestionKind, { fill: string; text: string; label: string }> = {
  good_news: { fill: '#E9DDF1', text: '#875A12', label: 'Good news' },
  thank_you: { fill: '#E9DDF1', text: '#4A1C6C', label: 'Thank you' },
  snapshot: { fill: '#CDBAD6', text: '#55426A', label: 'Snapshot' },
  play: { fill: '#E9DDF1', text: '#4A1C6C', label: 'Play' },
  plans: { fill: '#EEE4EC', text: '#55426A', label: 'Plans' },
  remember: { fill: '#F4D9C6', text: '#7A3A1E', label: 'Remember' },
  check_in: { fill: '#CDBAD6', text: '#55426A', label: 'Check-in' },
};

/** Sky tints for a mood. The lights stay the same. */
export const moodSky: Record<string, readonly [string, string]> = {
  clear: ['#F2C46D', '#4A1C6C'],
  clouds: ['#E7DCEE', '#6D4F8F'],
  rain: ['#8F7FAE', '#3C2E58'],
  storm: ['#4B3A63', '#1A1127'],
  starry: ['#E9DDF1', '#170B24'],
};

/** Sky stops for the cove, independent of the UI theme. */
export const coveSky = {
  dawn: ['#F6D9C4', '#C8D7E6'],
  day: ['#CFE3EE', '#CFE3EE'],
  dusk: ['#4B4A86', '#E9A27A'],
  night: ['#0E1726', '#1C2D52'],
} as const;

export type ThemeName = 'light' | 'dark';

export function themeColors(name: ThemeName): ThemeColors {
  return name === 'dark' ? night : day;
}

export type AppearanceChoice = 'system' | 'light' | 'dark';

const APPEARANCE_KEY = 'lunara_appearance_v1';
let appearanceChoice: AppearanceChoice = 'system';
const appearanceListeners = new Set<() => void>();

export function appearance(): AppearanceChoice {
  return appearanceChoice;
}

export async function loadAppearance(): Promise<void> {
  const stored = await AsyncStorage.getItem(APPEARANCE_KEY);
  if (stored === 'light' || stored === 'dark' || stored === 'system') {
    appearanceChoice = stored;
    appearanceListeners.forEach((listener) => listener());
  }
}

export async function saveAppearance(next: AppearanceChoice): Promise<void> {
  appearanceChoice = next;
  await AsyncStorage.setItem(APPEARANCE_KEY, next);
  appearanceListeners.forEach((listener) => listener());
}

export function useTheme(): { name: ThemeName; colors: ThemeColors; appearance: AppearanceChoice } {
  const scheme = useColorScheme();
  const [choice, setChoice] = useState(appearanceChoice);
  useEffect(() => {
    const listener = () => setChoice(appearanceChoice);
    appearanceListeners.add(listener);
    void loadAppearance();
    return () => {
      appearanceListeners.delete(listener);
    };
  }, []);
  const name: ThemeName = choice === 'system' ? (scheme === 'dark' ? 'dark' : 'light') : choice;
  return { name, colors: themeColors(name), appearance: choice };
}
