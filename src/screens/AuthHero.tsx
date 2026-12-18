import React from "react";
import { View, Text } from "react-native";
import { BrandMark, ThemeToggle } from "../components/ui";
import { spacing } from "../theme";
import { useTheme } from "../theme/useTheme";

/** Brand row (logo beside the Inventori name) plus page title, used on all auth screens. */
export function AuthHero({ title, subtitle }: { title: string; subtitle: string }) {
  const { colors, typography } = useTheme();
  return (
    <View style={{ alignItems: "center" }}>
      <View style={{ width: "100%", flexDirection: "row", justifyContent: "flex-end" }}>
        <ThemeToggle />
      </View>
      <BrandMark size="lg" />
      <Text style={[typography.display, { marginTop: spacing.xl, textAlign: "center" }]}>{title}</Text>
      <Text style={[typography.caption, { fontSize: 15, marginTop: 6, textAlign: "center" }]}>{subtitle}</Text>
    </View>
  );
}
