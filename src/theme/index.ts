import { Platform, ViewStyle } from "react-native";

export type ThemeMode = "light" | "dark" | "system";

/** Colour palettes. `colors` is mutated in place by applyPalette() so every
 *  component that reads it at render time picks up the active theme. */
export const palettes = {
  light: {
    primary: "#4F46E5",
    primaryDark: "#4338CA",
    primarySoft: "#EEF2FF",
    primaryRing: "#C7D2FE",
    background: "#F5F7FB",
    surface: "#FFFFFF",
    surfaceAlt: "#F8FAFC",
    border: "#E5E7EB",
    borderStrong: "#CBD5E1",
    text: "#0F172A",
    textSecondary: "#475569",
    muted: "#64748B",
    faint: "#94A3B8",
    success: "#059669",
    successSoft: "#ECFDF5",
    warning: "#D97706",
    warningSoft: "#FFFBEB",
    danger: "#DC2626",
    dangerSoft: "#FEF2F2",
    info: "#0284C7",
    infoSoft: "#F0F9FF",
    white: "#FFFFFF",
    black: "#000000",
    overlay: "rgba(15,23,42,0.4)",
  },
  dark: {
    primary: "#818CF8",
    primaryDark: "#6366F1",
    primarySoft: "#1E1B4B",
    primaryRing: "#3730A3",
    background: "#0B1120",
    surface: "#111827",
    surfaceAlt: "#1F2937",
    border: "#1F2937",
    borderStrong: "#374151",
    text: "#F8FAFC",
    textSecondary: "#CBD5E1",
    muted: "#94A3B8",
    faint: "#64748B",
    success: "#34D399",
    successSoft: "#052E22",
    warning: "#FBBF24",
    warningSoft: "#2E1F04",
    danger: "#F87171",
    dangerSoft: "#2D0F12",
    info: "#38BDF8",
    infoSoft: "#082235",
    white: "#FFFFFF",
    black: "#000000",
    overlay: "rgba(0,0,0,0.6)",
  },
};

export const colors: Record<keyof typeof palettes.light, string> = { ...palettes.light };

export type ResolvedMode = "light" | "dark";
let activeMode: ResolvedMode = "light";
const listeners: (() => void)[] = [];

/** Switch the active palette. Components that build styles once subscribe via onPaletteChange. */
export const applyPalette = (mode: ResolvedMode) => {
  if (mode === activeMode && colors.background === palettes[mode].background) return;
  activeMode = mode;
  Object.assign(colors, palettes[mode]);
  listeners.forEach((l) => l());
};

export const getActiveMode = () => activeMode;

export const onPaletteChange = (listener: () => void) => {
  listeners.push(listener);
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

/** Getters so text colour always reflects the active palette. */
export const typography = {
  get display() {
    return { fontSize: 28, fontWeight: "800" as const, color: colors.text };
  },
  get title() {
    return { fontSize: 20, fontWeight: "700" as const, color: colors.text };
  },
  get heading() {
    return { fontSize: 16, fontWeight: "700" as const, color: colors.text };
  },
  get body() {
    return { fontSize: 15, fontWeight: "400" as const, color: colors.text };
  },
  get caption() {
    return { fontSize: 13, fontWeight: "500" as const, color: colors.muted };
  },
  get overline() {
    return {
      fontSize: 11,
      fontWeight: "700" as const,
      color: colors.muted,
      letterSpacing: 0.8,
      textTransform: "uppercase" as const,
    };
  },
};

export const shadow: ViewStyle = Platform.select<ViewStyle>({
  ios: {
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  android: { elevation: 2 },
  default: {},
}) as ViewStyle;

/** Font: the platform system font (San Francisco / Roboto / browser default). No custom font is bundled. */
