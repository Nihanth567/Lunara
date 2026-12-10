import { type TextStyle } from 'react-native';

/** Alegreya for questions and titles. Alegreya Sans for the rest of the UI. */
export const fonts = {
  display: 'Alegreya',
  displaySemi: 'Alegreya',
  words: 'Alegreya',
  wordsItalic: 'AlegreyaItalic',
  sans: 'AlegreyaSans',
  sansMedium: 'AlegreyaSansMedium',
  sansBold: 'AlegreyaSansBold',
  sansExtra: 'AlegreyaSansExtraBold',
} as const;

const serif = (size: number, line: number, tracking: number, weight: TextStyle['fontWeight']): TextStyle => ({
  fontFamily: fonts.display,
  fontSize: size,
  lineHeight: line,
  letterSpacing: tracking,
  fontWeight: weight,
  fontVariant: ['lining-nums', 'tabular-nums'],
});

const sans = (family: string, size: number, line: number, tracking: number, weight: TextStyle['fontWeight']): TextStyle => ({
  fontFamily: family,
  fontSize: size,
  lineHeight: line,
  letterSpacing: tracking,
  fontWeight: weight,
  fontVariant: ['lining-nums', 'tabular-nums'],
});

export const type = {
  display: serif(38, 42, -0.45, '600'),
  title1: serif(30, 34, -0.3, '600'),
  question: serif(31, 35, -0.3, '500'),
  words: serif(19, 27, 0, '400'),
  wordsItalic: { ...serif(19, 27, 0, '400'), fontFamily: fonts.wordsItalic },
  headline: sans(fonts.sansBold, 18, 22, -0.2, '700'),
  body: sans(fonts.sans, 18, 25, 0, '400'),
  callout: sans(fonts.sans, 16, 22, 0, '400'),
  footnote: sans(fonts.sans, 14, 19, 0, '400'),
  eyebrow: sans(fonts.sansBold, 13, 16, 1.2, '700'),
} as const;

export const maxFontScaleDisplay = 1.3;
export const maxFontScale = 1.6;
