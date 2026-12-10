import { Platform, type TextStyle } from 'react-native';

/** Fraunces for kept words. The system face for everything functional. */
export const fonts = {
  display: 'Fraunces_500Medium',
  displaySemi: 'Fraunces_600SemiBold',
  words: 'Fraunces_400Regular',
  wordsItalic: 'Fraunces_400Regular_Italic',
  system: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
} as const;

const serif = (family: string, size: number, line: number, tracking: number, weight?: TextStyle['fontWeight']): TextStyle => ({
  fontFamily: family,
  fontSize: size,
  lineHeight: line,
  letterSpacing: tracking,
  fontWeight: weight,
});

const sans = (size: number, line: number, tracking: number, weight: TextStyle['fontWeight']): TextStyle => ({
  fontFamily: fonts.system,
  fontSize: size,
  lineHeight: line,
  letterSpacing: tracking,
  fontWeight: weight,
});

export const type = {
  display: serif(fonts.display, 40, 44, -0.5),
  title1: serif(fonts.displaySemi, 30, 36, -0.3),
  question: serif(fonts.display, 26, 32, -0.2),
  words: serif(fonts.words, 22, 30, 0),
  wordsItalic: serif(fonts.wordsItalic, 17, 24, 0),
  headline: sans(17, 22, -0.4, '600'),
  body: sans(17, 24, -0.4, '400'),
  callout: sans(15, 20, -0.2, '400'),
  footnote: sans(13, 18, -0.1, '400'),
  eyebrow: sans(13, 16, 0.2, '600'),
} as const;

/** Display, titles and questions stay a little quieter at the largest setting. */
export const maxFontScaleDisplay = 1.3;
export const maxFontScale = 1.6;
