/**
 * Core design tokens for MAUSAM Royal Black Luxury (Obsidian Black & Champagne Gold)
 * plus a refined Alabaster & Brushed Gold Light Mode.
 */

export type ThemeColorScheme = 'dark' | 'light';
export type ThemeMode = 'dark' | 'light' | 'system';

export const DARK_COLORS = {
  backgroundPrimary: '#08090D',
  backgroundSecondary: '#14161C',
  backgroundElevated: '#20232B',
  // Semantic accent slots mapped to Champagne Gold, Antique Gold & Platinum Silver
  accentBlue: '#D4AF70',
  accentPurple: '#A88B52',
  accentCyan: '#C5CBD4',
  accentAmber: '#D4AF70',
  accentEmerald: '#A4B5A7',
  accentGold: '#D4AF70',
  accentGoldMuted: '#A88B52',
  accentSilver: '#C5CBD4',
  textPrimary: '#F5F3EE',
  textSecondary: '#A5AAB4',
  textMuted: '#787E89',
  textOnAccent: '#08090D',
  borderSubtle: 'rgba(197, 203, 212, 0.08)',
  borderGlass: 'rgba(197, 203, 212, 0.14)',
  borderAccent: 'rgba(212, 175, 112, 0.30)',
  borderPurple: 'rgba(168, 139, 82, 0.32)',
  glowBlue: 'rgba(212, 175, 112, 0.07)',
  glowPurple: 'rgba(197, 203, 212, 0.05)',
  tintPrimary: 'rgba(212, 175, 112, 0.13)',
  tintSecondary: 'rgba(168, 139, 82, 0.14)',
  surfaceGlassTop: 'rgba(22, 24, 31, 0.94)',
  surfaceGlassBottom: 'rgba(16, 18, 24, 0.90)',
  surfaceOverlay: 'rgba(8, 9, 13, 0.56)',
  surfaceTrack: 'rgba(197, 203, 212, 0.10)',
  surfaceSwitchOff: 'rgba(197, 203, 212, 0.18)',
  surfaceNavAndroid: 'rgba(8, 9, 13, 0.96)',
  surfaceNavIOS: 'rgba(14, 16, 22, 0.85)',
} as const;

export const LIGHT_COLORS = {
  backgroundPrimary: '#F4F2EC',
  backgroundSecondary: '#FFFFFF',
  backgroundElevated: '#EAE6DC',
  accentBlue: '#9E7B3B',
  accentPurple: '#785E2F',
  accentCyan: '#5B626E',
  accentAmber: '#9E7B3B',
  accentEmerald: '#4A6B56',
  accentGold: '#9E7B3B',
  accentGoldMuted: '#785E2F',
  accentSilver: '#5B626E',
  textPrimary: '#14161C',
  textSecondary: '#4F545E',
  textMuted: '#737984',
  textOnAccent: '#FFFFFF',
  borderSubtle: 'rgba(20, 22, 28, 0.08)',
  borderGlass: 'rgba(20, 22, 28, 0.12)',
  borderAccent: 'rgba(158, 123, 59, 0.30)',
  borderPurple: 'rgba(120, 94, 47, 0.28)',
  glowBlue: 'rgba(158, 123, 59, 0.07)',
  glowPurple: 'rgba(91, 98, 110, 0.05)',
  tintPrimary: 'rgba(158, 123, 59, 0.11)',
  tintSecondary: 'rgba(120, 94, 47, 0.11)',
  surfaceGlassTop: 'rgba(255, 255, 255, 0.98)',
  surfaceGlassBottom: 'rgba(245, 243, 238, 0.94)',
  surfaceOverlay: 'rgba(20, 22, 28, 0.04)',
  surfaceTrack: 'rgba(20, 22, 28, 0.09)',
  surfaceSwitchOff: 'rgba(20, 22, 28, 0.16)',
  surfaceNavAndroid: 'rgba(255, 255, 255, 0.96)',
  surfaceNavIOS: 'rgba(255, 255, 255, 0.88)',
} as const;

export interface ThemePalette {
  backgroundPrimary: string;
  backgroundSecondary: string;
  backgroundElevated: string;
  accentBlue: string;
  accentPurple: string;
  accentCyan: string;
  accentAmber: string;
  accentEmerald: string;
  accentGold: string;
  accentGoldMuted: string;
  accentSilver: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnAccent: string;
  borderSubtle: string;
  borderGlass: string;
  borderAccent: string;
  borderPurple: string;
  glowBlue: string;
  glowPurple: string;
  tintPrimary: string;
  tintSecondary: string;
  surfaceGlassTop: string;
  surfaceGlassBottom: string;
  surfaceOverlay: string;
  surfaceTrack: string;
  surfaceSwitchOff: string;
  surfaceNavAndroid: string;
  surfaceNavIOS: string;
}

export const DARK_GRADIENTS = {
  heroCard: ['#1C1F27', '#101218'] as readonly [string, string],
  glassCard: ['#171A21', '#111319'] as readonly [string, string],
  accentPill: ['#D4AF70', '#A88B52'] as readonly [string, string],
  tempRange: ['#C5CBD4', '#D4AF70'] as readonly [string, string],
  alertCard: ['#1C1A16', '#14161C'] as readonly [string, string],
};

export const LIGHT_GRADIENTS = {
  heroCard: ['#FFFFFF', '#EFECE4'] as readonly [string, string],
  glassCard: ['#FFFFFF', '#F7F5F0'] as readonly [string, string],
  accentPill: ['#9E7B3B', '#785E2F'] as readonly [string, string],
  tempRange: ['#5B626E', '#9E7B3B'] as readonly [string, string],
  alertCard: ['#FAF6EE', '#FFFFFF'] as readonly [string, string],
};

export type ThemeGradients = typeof DARK_GRADIENTS;

export const COLORS = DARK_COLORS;
export const GRADIENTS = DARK_GRADIENTS;

export function getThemeTokens(scheme: ThemeColorScheme): {
  colors: ThemePalette;
  gradients: ThemeGradients;
} {
  return scheme === 'light'
    ? { colors: LIGHT_COLORS, gradients: LIGHT_GRADIENTS }
    : { colors: DARK_COLORS, gradients: DARK_GRADIENTS };
}

export const SHADOWS = {
  cardDark: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.38,
    shadowRadius: 18,
    elevation: 6,
  },
  cardLight: {
    shadowColor: '#14161C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 3,
  },
} as const;

export const SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const RADII = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  full: 9999,
} as const;

export const TYPOGRAPHY = {
  heroTemp: {
    fontSize: 74,
    fontWeight: '600' as const,
    lineHeight: 80,
    letterSpacing: -2.5,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '700' as const,
    letterSpacing: 5,
  },
  brandHeader: {
    fontSize: 16,
    fontWeight: '700' as const,
    letterSpacing: 3.4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    letterSpacing: 0.25,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 20,
  },
  body: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500' as const,
    lineHeight: 22,
  },
  label: {
    fontSize: 13,
    fontWeight: '600' as const,
    letterSpacing: 0.2,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
  },
} as const;
