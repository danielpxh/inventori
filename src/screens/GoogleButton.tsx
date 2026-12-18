import React from "react";
import { View, Text, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useGoogleSignIn } from "../hooks/useGoogleSignIn";
import { radius, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";

/** "or" divider, Google sign-in button and any Google error message. */
export function GoogleSection({ label = "Continue with Google" }: { label?: string }) {
  const { colors, typography } = useTheme();
  const g = useGoogleSignIn();
  const disabled = !g.ready || g.busy;
  return (
    <View style={{ marginTop: spacing.xl }}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: spacing.lg }}>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
        <Text style={[typography.caption, { marginHorizontal: spacing.md }]}>or</Text>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
      </View>
      <Pressable
        onPress={() => g.signIn()}
        disabled={disabled}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          height: 50,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        })}
      >
        <MaterialCommunityIcons name="google" size={20} color="#DB4437" />
        <Text style={{ marginLeft: 10, fontWeight: "700", fontSize: 15, color: colors.text }}>{g.busy ? "Signing in…" : label}</Text>
      </Pressable>
      {!g.configured && (
        <Text style={[typography.caption, { marginTop: 8, textAlign: "center" }]}>Google sign-in isn't set up yet.</Text>
      )}
      {!!g.error && <Text style={{ color: colors.danger, fontSize: 12, marginTop: 8, textAlign: "center" }}>{g.error}</Text>}
    </View>
  );
}
