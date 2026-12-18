import { Platform, useWindowDimensions } from "react-native";

/** Width (px) at which web switches to the sidebar layout. */
export const WIDE_WEB_BREAKPOINT = 900;

/** True on web when the window is wide enough for the sidebar layout. */
export function useIsWideWeb(): boolean {
  const { width } = useWindowDimensions();
  return Platform.OS === "web" && width >= WIDE_WEB_BREAKPOINT;
}
