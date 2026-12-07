export type Palette = {
  bg: string;
  card: string;
  text: string;
  textMuted: string;
  gold: string;
  goldSoft: string;
  line: string;
  active: string;
  player: string;
  onGold: string;
  danger: string;
};

export const light: Palette = {
  bg: '#F7F3EA',
  card: '#FFFDF7',
  text: '#1D1A15',
  textMuted: '#7D7466',
  gold: '#B8913F',
  goldSoft: '#F2E8D2',
  line: '#E8DCC2',
  active: '#6B5530',
  player: '#2A2620',
  onGold: '#FFFFFF',
  danger: '#A4372B',
};

export const dark: Palette = {
  bg: '#16130E',
  card: '#221D16',
  text: '#F1EADB',
  textMuted: '#B2A891',
  gold: '#D4AD5C',
  goldSoft: '#3A3020',
  line: '#3B3224',
  active: '#D4AD5C',
  player: '#0E0C09',
  onGold: '#16130E',
  danger: '#E07A6C',
};

export const fonts = {
  ui: 'Heebo_400Regular',
  uiMedium: 'Heebo_500Medium',
  uiBold: 'Heebo_700Bold',
  uiHeavy: 'Heebo_800ExtraBold',
  /** Torah and prayer text: Noto Serif Hebrew draws every nikud and cantillation mark. */
  text: 'NotoSerifHebrew_500Medium',
  textBold: 'NotoSerifHebrew_700Bold',
  scripture: 'FrankRuhlLibre_400Regular',
  scriptureBold: 'FrankRuhlLibre_700Bold',
};

export const radius = { card: 22, sheet: 24, chip: 14, pill: 999 };
export const minTouch = 44;
