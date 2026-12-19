import React, { useEffect, useRef } from "react";
import { Animated, Pressable, Text } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { radius, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";

export type ToastKind = "success" | "error";

/**
 * Short notification that fades in at the top and hides itself.
 * Works on web and native (react-native-web's Alert does nothing).
 */
export function Toast({
  message,
  kind = "success",
  onHide,
  duration = 4000,
}: {
  message: string;
  kind?: ToastKind;
  onHide: () => void;
  duration?: number;
}) {
  const { colors, typography } = useTheme();
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    const t = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => onHide());
    }, duration);
    return () => clearTimeout(t);
  }, [message, duration, onHide, opacity]);

  const tint = kind === "error" ? colors.danger : colors.primary;
  return (
    <Animated.View
      pointerEvents="box-none"
      style={{ position: "absolute", top: spacing.xl, left: spacing.lg, right: spacing.lg, zIndex: 100, opacity }}
    >
      <Pressable
        onPress={onHide}
        accessibilityRole="alert"
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.sm,
          padding: spacing.md,
          borderRadius: radius.md,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: tint,
        }}
      >
        <MaterialCommunityIcons name={kind === "error" ? "alert-circle" : "check-circle"} size={22} color={tint} />
        <Text style={[typography.body, { flex: 1, color: colors.text }]}>{message}</Text>
      </Pressable>
    </Animated.View>
  );
}
