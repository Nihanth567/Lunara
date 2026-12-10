// Lunara · Royal Purple design tokens (concept, not wired into the app)
// Fonts: Alegreya (display, OFL) + Alegreya Sans (UI, OFL). Files in ./fonts
export const royal = {
  signature: '#4A1C6C', // "Lunara Royal": brand, primary button (light), hero base
  royal600: '#5A2585',  // button gradient top, dark-mode brand tint
  royal700: '#3E1660',  // button gradient bottom
  heroDeep: '#2A1043',  // hero image well / fade target
  heroNight: '#1C0A30', // matches fox concept backdrop
  soft: '#E9DDF1',      // lilac wash, Maya avatar
} as const;

export const gold = {
  // The ONE accent: starlight. Live-tonight marker, sparkles, selected ring, seal.
  candle: '#F2C46D',    // on dark surfaces (11.8:1 on night bg)
  candleLight: '#E9B65A', // fills/glows on light surfaces (never text)
  textOnLight: '#875A12', // the only gold allowed as text on light (5.4:1)
  deep: '#B9852F',      // seal coin shading
} as const;

export const light = {
  bg: '#F7F1F4', surface: '#FFFBFD', sunken: '#EEE4EC', line: 'rgba(74,28,108,0.10)', line2: 'rgba(74,28,108,0.18)',
  ink: '#21102E', ink2: '#55426A', ink3: '#6E5C7C',
  primary: royal.signature, onPrimary: '#FBF4F1', accent: gold.candleLight, accentText: gold.textOnLight,
  tabBar: 'rgba(255,251,253,0.92)',
} as const;

export const dark = {
  bg: '#130A1D', surface: '#1E1130', sunken: '#180D26', raised: '#291840', line: 'rgba(240,225,255,0.08)', line2: 'rgba(240,225,255,0.15)',
  ink: '#F7EEF2', ink2: '#CDBAD6', ink3: '#A08BAE',
  primary: '#FBF4F1', onPrimary: '#3A1557', accent: gold.candle, accentText: gold.candle,
  tabBar: 'rgba(36,20,54,0.92)',
} as const;

// Hero card is the same royal object in both modes.
export const hero = {
  gradient: ['#2A1043', '#2A1043', '#4A1C6C'], stops: [0, 0.45, 1],
  ink: '#F7EEF2', ink2: '#E6D3EF', eyebrow: '#C7B2D6', button: ['#FFF8F4', '#EFE0EA'], buttonInk: '#3A1557',
} as const;

export const skies = {
  clear: ['#FFF4D6', '#F2C46D', '#8E5FB8', '#4A1C6C'],
  clouds: ['#E7DCEE', '#A992C2', '#6D4F8F'],
  rain: ['#8F7FAE', '#5B4A7E', '#3C2E58'],
  storm: ['#4B3A63', '#2A1D3E', '#1A1127'],
  night: ['#E9DDF1', '#2C1147', '#170B24'],
} as const;

export const partner = { a: { bg: '#E9DDF1', ink: '#4A1C6C' }, b: { bg: '#F4D9C6', ink: '#7A3A1E' } } as const; // Maya's plum fox / Sam's ember fox

export const type = {
  display: 'Alegreya', ui: 'AlegreyaSans',
  h1: { family: 'Alegreya', size: 38, line: 42, weight: '600', tracking: -0.45 },
  h2: { family: 'Alegreya', size: 30, line: 34, weight: '600', tracking: -0.3 },
  question: { family: 'Alegreya', size: 31, line: 35, weight: '500', tracking: -0.3 },
  answer: { family: 'Alegreya', size: 19, line: 27, weight: '400' },
  body: { family: 'AlegreyaSans', size: 18, line: 25, weight: '400' },
  sub: { family: 'AlegreyaSans', size: 16, line: 22, weight: '400' },
  label: { family: 'AlegreyaSans', size: 18, weight: '700' }, // buttons
  eyebrow: { family: 'AlegreyaSans', size: 13, line: 16, weight: '700', tracking: 1.2, upper: true },
  foot: { family: 'AlegreyaSans', size: 14, line: 19, weight: '400' },
  numerals: { fontVariant: ['lining-nums', 'tabular-nums'] as const }, // Alegreya defaults to old-style figures
} as const;

export const radius = { hero: 34, card: 26, tile: 24, tileImage: 18, button: 28, chip: 17, tabBar: 33, squircle: true } as const;
export const size = { button: 56, buttonSecondary: 56, tabBar: 66, chip: 34, avatar: 38, sky: 58, gutter: 20 } as const;
export const shadow = {
  light: ['0 1px 2px rgba(46,16,70,.06)', '0 12px 30px -14px rgba(46,16,70,.12)'],
  dark: ['0 1px 2px rgba(0,0,0,.35)', '0 12px 30px -14px rgba(0,0,0,.5)'],
  hero: ['0 2px 4px rgba(30,8,50,.18)', '0 26px 50px -22px rgba(58,21,87,.55)'],
} as const;

// Starlight motif: 4-point star (path below), gold only, max 6 per screen, never on body text,
// opacity .35–.7, sizes 5–11pt. One star per screen may be "live" (glow halo) = something is happening tonight.
export const starPath = 'M12 0C12.9 7.2 16.8 11.1 24 12C16.8 12.9 12.9 16.8 12 24C11.1 16.8 7.2 12.9 0 12C7.2 11.1 11.1 7.2 12 0Z';

export const motion = {
  press: { scale: 0.97, duration: 180, dampingRatio: 1 },
  release: { duration: 320, dampingRatio: 0.8 },
  sealLightUp: { duration: 400, easing: 'easeOut' },
  liveStarBreath: { period: 4800, opacityFrom: 0.55, opacityTo: 1, haloScale: [0.9, 1.15] },
  sparkleTwinkle: { periodMin: 3500, periodMax: 7000, minOpacity: 0.15, maxDelay: 6000 },
  reveal: { maxTotal: 1400, stagger: 60 },
  paywallNodes: { stagger: 120 },
  stonePop: { duration: 300, dampingRatio: 0.6 },
  tab: { crossfade: 150, pillSlide: 380 },
  tryOnSwap: { crossfade: 220 },
  reduceMotion: 'fox loops pause on first frame; sparkles static; springs become 150ms fades',
} as const;
