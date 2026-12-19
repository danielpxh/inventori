import React, { useEffect, useRef } from "react";
import { Animated, Easing, Text, View } from "react-native";
import { BrandMark } from "./ui";
import { spacing } from "../theme";
import { useTheme } from "../theme/useTheme";

/** Full-screen splash shown while Inventori restores the signed-in session. */
export function LoadingScreen({ message = "Loading your inventory…" }: { message?: string }) {
  const { colors, typography } = useTheme();
  const pulse = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(0)).current; // 0 → 1 fill

  useEffect(() => {
    const breathe = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    // Timed fill from 0 to 100%, restarting each cycle (real restore progress is not reported).
    const slide = Animated.loop(
      Animated.sequence([
        Animated.timing(bar, { toValue: 1, duration: 1600, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
        Animated.timing(bar, { toValue: 0, duration: 0, useNativeDriver: false }),
      ])
    );
    breathe.start();
    slide.start();
    return () => {
      breathe.stop();
      slide.stop();
    };
  }, [pulse, bar]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });
  const fillWidth = bar.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background, padding: spacing.xl }}>
      <Animated.View style={{ transform: [{ scale }], opacity }}>
        <BrandMark size="lg" />
      </Animated.View>

      {/* Progress bar: fills 0 → 100% */}
      <View style={{ width: 180, height: 4, borderRadius: 2, backgroundColor: colors.border, overflow: "hidden", marginTop: spacing.xl }}>
        <Animated.View style={{ width: fillWidth, height: 4, borderRadius: 2, backgroundColor: colors.primary }} />
      </View>

      <Text style={[typography.caption, { marginTop: spacing.md }]}>{message}</Text>
    </View>
  );
}
