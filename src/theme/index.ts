import { Platform, ViewStyle } from "react-native";

export type ThemeMode = "light" | "dark" | "system";

/** Colour palettes. Read through useTheme() so components re-render on theme change. */
export const palettes = {
  light: {
    primary: "#4D6B2F",
    primaryDark: "#3B5323",
    primarySoft: "#EEF3E6",
    primaryRing: "#B9CBA0",
    background: "#F7F6F1",
    surface: "#FFFFFF",
    surfaceAlt: "#F1F0EA",
    border: "#E2E0D6",
    borderStrong: "#CBC8B9",
    text: "#1C1F17",
    textSecondary: "#3F4536",
    muted: "#6F7663",
    faint: "#A3A894",
    success: "#3D7A3A",
    successSoft: "#E8F3E6",
    warning: "#B7791F",
    warningSoft: "#FBF4E4",
    danger: "#B42318",
    dangerSoft: "#FDECEA",
    info: "#6B5B2E",
    infoSoft: "#F3EFE2",
    white: "#FFFFFF",
    black: "#000000",
    overlay: "rgba(28,31,23,0.45)",
    onPrimary: "#FFFFFF",
    heroOverlay: "rgba(255,255,255,0.16)",
    heroBg: "#4D6B2F",
    heroText: "#FFFFFF",
    heroBorder: "#4D6B2F",
  },
  dark: {
    primary: "#9AA77F",
    primaryDark: "#818F68",
    primarySoft: "#21251A",
    primaryRing: "#3D4830",
    background: "#131411",
    surface: "#1B1C18",
    surfaceAlt: "#24251F",
    border: "#34362E",
    borderStrong: "#4A4D42",
    text: "#F4F4EF",
    textSecondary: "#D2D3CA",
    muted: "#A4A698",
    faint: "#8A8D80",
    success: "#8DAE82",
    successSoft: "#17251A",
    warning: "#E5B45A",
    warningSoft: "#2A2010",
    danger: "#F08A7E",
    dangerSoft: "#2D1714",
    info: "#D9C48A",
    infoSoft: "#282214",
    white: "#FFFFFF",
    black: "#000000",
    overlay: "rgba(0,0,0,0.6)",
    onPrimary: "#1A1F12",
    heroOverlay: "rgba(255,255,255,0.05)",
    heroBg: "#24251F",
    heroText: "#F4F4EF",
    heroBorder: "#3D4830",
  },
};

export type ResolvedMode = "light" | "dark";

export type Palette = (typeof palettes)["light"];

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

/** Typography built from a palette. Used by useTheme(). */
export const makeTypography = (c: Palette) => ({
  display: { fontSize: 28, fontWeight: "800" as const, color: c.text },
  title: { fontSize: 20, fontWeight: "700" as const, color: c.text },
  heading: { fontSize: 16, fontWeight: "700" as const, color: c.text },
  body: { fontSize: 15, fontWeight: "400" as const, color: c.text },
  caption: { fontSize: 13, fontWeight: "500" as const, color: c.muted },
  overline: {
    fontSize: 11,
    fontWeight: "700" as const,
    color: c.muted,
    letterSpacing: 0.8,
    textTransform: "uppercase" as const,
  },
});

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
