/**
 * Core design tokens for MAUSAM.
 * Centralized palette, gradients, spacing, radii, and typography scale.
 */

export const COLORS = {
  backgroundPrimary: '#080D1B',
  backgroundSecondary: '#101A2D',
  backgroundElevated: '#16233B',
  accentBlue: '#4D9FFF',
  accentPurple: '#9366FF',
  accentCyan: '#60C3FF',
  accentAmber: '#FFB84D',
  accentEmerald: '#3DD598',
  textPrimary: '#FFFFFF',
  textSecondary: '#B3C0D4',
  textMuted: '#73849E',
  borderSubtle: 'rgba(255, 255, 255, 0.09)',
  borderGlass: 'rgba(255, 255, 255, 0.14)',
  borderAccent: 'rgba(77, 159, 255, 0.34)',
  borderPurple: 'rgba(147, 102, 255, 0.36)',
  glowBlue: 'rgba(77, 159, 255, 0.16)',
  glowPurple: 'rgba(147, 102, 255, 0.16)',
  surfaceGlassTop: 'rgba(22, 35, 59, 0.88)',
  surfaceGlassBottom: 'rgba(16, 26, 45, 0.72)',
  surfaceNavAndroid: 'rgba(12, 20, 38, 0.88)',
  surfaceNavIOS: 'rgba(16, 26, 45, 0.65)',
} as const;

export const GRADIENTS = {
  heroCard: ['rgba(28, 45, 78, 0.92)', 'rgba(16, 26, 45, 0.86)'] as const,
  glassCard: ['rgba(22, 35, 59, 0.86)', 'rgba(14, 23, 40, 0.78)'] as const,
  accentPill: ['#4D9FFF', '#9366FF'] as const,
  tempRange: ['#4D9FFF', '#9366FF'] as const,
  alertCard: ['rgba(147, 102, 255, 0.22)', 'rgba(77, 159, 255, 0.12)'] as const,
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
    fontSize: 68,
    fontWeight: '700' as const,
    lineHeight: 74,
    letterSpacing: -2,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '700' as const,
    letterSpacing: 5,
  },
  brandHeader: {
    fontSize: 16,
    fontWeight: '700' as const,
    letterSpacing: 3.2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    letterSpacing: 0.2,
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
