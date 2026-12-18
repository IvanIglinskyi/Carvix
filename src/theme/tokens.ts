/**
 * Design tokens — "Premium Automotive" direction.
 * Dark-first: graphite/black surfaces, restrained red accent, glass-like elevation.
 * Components must read colors, spacing, radii and type from here. No literal values in UI code.
 */

export const colors = {
  background: '#0B0C0E',
  surface: '#15171B',
  surfaceElevated: '#1D2025',
  glass: 'rgba(255, 255, 255, 0.05)',
  glassStrong: 'rgba(255, 255, 255, 0.09)',
  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(255, 255, 255, 0.16)',

  textPrimary: '#F4F5F6',
  textSecondary: '#A3A8B0',
  textTertiary: '#6E737C',
  textOnAccent: '#FFFFFF',

  accent: '#D92B3A',
  accentPressed: '#A81E2B',
  accentMuted: 'rgba(217, 43, 58, 0.16)',

  // Telemetry / connection status. "unknown" and "stale" must never look like "ok".
  statusOk: '#34D399',
  statusWarning: '#F5B942',
  statusError: '#F87171',
  statusUnknown: '#6E737C',
  statusStale: '#9AA3B2',
  statusDemo: '#7C9CFF',
} as const;

export type ColorToken = keyof typeof colors;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export type SpacingToken = keyof typeof spacing;

export const radii = {
  sm: 8,
  md: 12,
  lg: 20,
  pill: 999,
} as const;

export type RadiusToken = keyof typeof radii;

export const typography = {
  // Font sizes in points. Text containers must not use fixed heights (dynamic type).
  size: {
    caption: 12,
    body: 15,
    bodyLarge: 17,
    title: 22,
    display: 34,
  },
  lineHeight: {
    caption: 16,
    body: 22,
    bodyLarge: 24,
    title: 28,
    display: 40,
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
} as const;

export type TypographyVariant = keyof typeof typography.size;

export const motion = {
  fast: 150,
  base: 250,
  slow: 400,
} as const;

export const tokens = { colors, spacing, radii, typography, motion } as const;
