import { Platform } from 'react-native';

/**
 * Alma Matter color semantics
 *
 * - primary (violet)  → brand, headings, verified, nav
 * - secondary (mint)    → progress, success, funded — bars, amounts raised, steps
 * - accent (rose)       → energy, action — donate CTAs, likes, badges, quick actions
 * - background          → warm white surfaces — screens, headers
 * - card                → white elevated content on warm backgrounds
 */
export const Colors = {
  background: '#FFF8F1',
  primary: '#6D5EF6',
  primaryLight: '#8B7FF8',
  primaryDark: '#5548D4',
  secondary: '#2ED6A1',
  secondaryLight: '#5AE0B8',
  secondaryDark: '#24B884',
  accent: '#F72855',
  accentDark: '#D91F48',
  /** @deprecated Use Colors.secondary for funded/progress states */
  success: '#2ED6A1',
  card: '#FFFFFF',
  border: '#F0E6DC',
  text: '#171717',
  textMuted: '#525252',
  error: '#DC2626',
  overlay: 'rgba(23,23,23,0.5)',
} as const;

/** Mint wash for hero funding panels */
export const fundingPanelBg = `${Colors.secondary}14`;
export const fundingTrackBg = `${Colors.secondary}20`;

/** Semantic aliases — prefer these in new code */
export const Palette = {
  trust: Colors.primary,
  progress: Colors.secondary,
  action: Colors.accent,
  surface: Colors.background,
  elevated: Colors.card,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const MaxContentWidth = 480;

export const TabBarHeight = Platform.select({ ios: 50, android: 56, default: 50 }) ?? 50;

export function tabBarBottomPadding(safeAreaBottom = 0, extra = 0) {
  if (Platform.OS === 'ios') {
    return TabBarHeight + extra;
  }
  return TabBarHeight + safeAreaBottom + extra;
}

/** @deprecated Prefer tabBarBottomPadding(insets.bottom) or useTabBarPadding() */
export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;

export const cardShadow = Platform.select({
  ios: {
    shadowColor: '#171717',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  android: { elevation: 2 },
  default: {},
});

/** Feed image-bottom fade into card content */
export const Gradients = {
  imageFade: ['transparent', 'rgba(255,248,241,0.75)', Colors.card] as const,
  imageFadeHeight: 120,
  imageFadeOverlap: 110,
  verticalStart: { x: 0, y: 0 },
  verticalEnd: { x: 0, y: 1 },
} as const;

export const Fonts = {
  /** Manrope — headings, logo, hero numbers */
  display: {
    regular: 'Manrope_400Regular',
    medium: 'Manrope_500Medium',
    semiBold: 'Manrope_600SemiBold',
    bold: 'Manrope_700Bold',
  },
  /** DM Sans — body copy, labels, inputs, UI */
  sans: {
    regular: 'DMSans_400Regular',
    medium: 'DMSans_500Medium',
    semiBold: 'DMSans_600SemiBold',
    bold: 'DMSans_700Bold',
  },
  family: 'DMSans_400Regular',
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semiBold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
} as const;
