import { useMemo } from "react";
import { makeTypography, palettes } from "./index";
import { useSettings } from "../contexts/SettingsContext";

/**
 * The active palette and typography for the current theme mode.
 * Components call this and read `colors` / `typography` as locals, so they
 * re-render whenever the theme changes.
 */
export function useTheme() {
  const { resolvedMode } = useSettings();
  return useMemo(() => {
    const colors = palettes[resolvedMode];
    return { colors, typography: makeTypography(colors) };
  }, [resolvedMode]);
}
