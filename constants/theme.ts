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
  accent: string;
  link: string;
  onPrimary: string;
  danger: string;
  ink: string;
  shadow: string;
}

export const day: ThemeColors = {
  bg: '#FBF6EE',
  surface: '#FFFFFF',
  surface2: '#F3ECE0',
  line: '#E9E2D6',
  text: '#1E2233',
  text2: '#5E6377',
  text3: '#8A8E9C',
  accent: '#E3A23B',
  link: '#2F6F8F',
  onPrimary: '#FBF6EE',
  danger: '#B3412E',
  ink: '#1E2233',
  shadow: 'rgba(30, 34, 51, 0.06)',
};

export const night: ThemeColors = {
  bg: '#0E1726',
  surface: '#16223A',
  surface2: '#1E2D4A',
  line: '#263655',
  text: '#F5EBD7',
  text2: '#A7B1C6',
  text3: '#76809A',
  accent: '#F2C66D',
  link: '#7CC3DC',
  onPrimary: '#0E1726',
  danger: '#B3412E',
  ink: '#1E2233',
  shadow: 'transparent',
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
  { name: 'coral', label: 'Coral', day: '#E0694F', dayText: '#B84A33', night: '#F08A70' },
  { name: 'sea', label: 'Sea', day: '#3B88A6', dayText: '#2C6E88', night: '#7CC3DC' },
  { name: 'moss', label: 'Moss', day: '#6E9A55', dayText: '#4D7339', night: '#A3CC8A' },
  { name: 'plum', label: 'Plum', day: '#9A5C8C', dayText: '#7D4470', night: '#D29AC4' },
  { name: 'honey', label: 'Honey', day: '#D9A23A', dayText: '#8C6416', night: '#F2C66D' },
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
  good_news: { fill: '#D9A23A', text: '#8C6416', label: 'Good news' },
  thank_you: { fill: '#E0694F', text: '#B84A33', label: 'Thank you' },
  snapshot: { fill: '#3B88A6', text: '#2C6E88', label: 'Snapshot' },
  play: { fill: '#9A5C8C', text: '#7D4470', label: 'Play' },
  plans: { fill: '#6E9A55', text: '#4D7339', label: 'Plans' },
  remember: { fill: '#C9A27E', text: '#7A5A3A', label: 'Remember' },
  check_in: { fill: '#A7B1C6', text: '#5E6377', label: 'Check-in' },
};

/** Sky tints for a mood. The lights stay the same. */
export const moodSky: Record<string, readonly [string, string]> = {
  clear: ['#CFE3EE', '#F6E7D4'],
  clouds: ['#C9D4E4', '#E4E0D8'],
  rain: ['#6E86A6', '#A7B1C6'],
  storm: ['#2C3A55', '#1E2A40'],
  starry: ['#0E1726', '#243456'],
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
