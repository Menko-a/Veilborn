import { StyleSheet, Platform } from 'react-native';

// ─── Color Palette ─────────────────────────────────────────────────────────────
export const COLORS = {
  background: '#0a0a0f',
  surface: '#12121a',
  veil: '#1e1230',
  accent: '#7b4fd4',
  accentGlow: '#a87fff',
  gold: '#c9a84c',
  goldDim: '#8a6a2a',
  danger: '#8b1a1a',
  dangerLight: '#c0392b',
  text: '#e8e0d0',
  textMuted: '#6b6570',
  success: '#2d6e4e',
  successLight: '#3a8a62',
  border: '#2a1f45',
  borderGold: '#4a3820',
  cardBg: '#16112a',
  overlay: 'rgba(0, 0, 0, 0.75)',
  mana: '#5b3fa0',
  manaLight: '#a87fff',
  healthRed: '#8b1a1a',
  healthRedLight: '#c0392b',
  white: '#ffffff',
  transparent: 'transparent',
};

// ─── Typography ────────────────────────────────────────────────────────────────
export const FONTS = {
  display: 'CinzelDecorative_400Regular',
  body: 'CrimsonText_400Regular',
  bodySemiBold: 'CrimsonText_600SemiBold',
  mono: 'ShareTechMono_400Regular',
};

// ─── Spacing ───────────────────────────────────────────────────────────────────
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// ─── Border Radius ─────────────────────────────────────────────────────────────
export const RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 20,
  round: 999,
};

// ─── Shadows ───────────────────────────────────────────────────────────────────
export const SHADOWS = {
  glow: {
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 8,
  },
  goldGlow: {
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5,
  },
};

// ─── Rarity Colors ─────────────────────────────────────────────────────────────
export const RARITY_COLORS = {
  common: COLORS.textMuted,
  rare: COLORS.accentGlow,
  cursed: COLORS.danger,
};

// ─── Common StyleSheet ─────────────────────────────────────────────────────────
export const S = StyleSheet.create({
  flex1: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pad: { padding: SPACING.md },
  padH: { paddingHorizontal: SPACING.md },
  padV: { paddingVertical: SPACING.md },

  // Typography
  titleText: {
    fontFamily: FONTS.display,
    color: COLORS.gold,
    fontSize: Platform.OS === 'ios' ? 22 : 20,
    textAlign: 'center',
    letterSpacing: 1,
  },
  headingText: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 16,
    letterSpacing: 0.5,
  },
  bodyText: {
    fontFamily: FONTS.body,
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 22,
  },
  mutedText: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
  },
  monoText: {
    fontFamily: FONTS.mono,
    color: COLORS.text,
    fontSize: 13,
  },
  goldText: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 14,
  },
  errorText: {
    fontFamily: FONTS.body,
    color: COLORS.dangerLight,
    fontSize: 13,
    textAlign: 'center',
  },

  // Cards
  card: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  cardGold: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },

  // Inputs
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    color: COLORS.text,
    fontFamily: FONTS.body,
    fontSize: 15,
    marginBottom: SPACING.sm,
  },
  inputFocused: {
    borderColor: COLORS.accent,
  },

  // Buttons
  btnPrimary: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
  },
  btnGold: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
  },
  btnDanger: {
    backgroundColor: COLORS.danger,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
  },
  btnOutline: {
    backgroundColor: COLORS.transparent,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.accent,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
  },
  btnText: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 13,
    letterSpacing: 0.5,
  },
  btnTextDark: {
    fontFamily: FONTS.display,
    color: COLORS.background,
    fontSize: 13,
    letterSpacing: 0.5,
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
});
