// Shared UI kit: every screen is built from these so the app looks consistent
// in light and dark mode and adapts from phone to desktop browser widths.
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
  ScrollView,
  TextStyle,
  Platform,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Palette, radius, shadow, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { StockStatus } from "../types";
import { useIsWideWeb } from "../hooks/useLayout";
import { useSettings } from "../contexts/SettingsContext";
import { PasswordStrength } from "../utils/validators";

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

/** Max content width on large screens (web / tablet). */
export const CONTENT_MAX_WIDTH = 1080;

/* ------------------------------------------------------------------ */
/* Brand                                                               */
/* ------------------------------------------------------------------ */

export function BrandMark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const { colors, typography } = useTheme();
  const box = size === "lg" ? 52 : size === "md" ? 36 : 28;
  const icon = size === "lg" ? 28 : size === "md" ? 20 : 16;
  const text = size === "lg" ? 26 : size === "md" ? 18 : 16;
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <View style={{ width: box, height: box, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}>
        <MaterialCommunityIcons name="package-variant-closed" size={icon} color={colors.white} />
      </View>
      <Text style={{ marginLeft: 10, fontSize: text, fontWeight: "800", color: colors.text, letterSpacing: -0.3 }}>Inventori</Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export function Screen({
  children,
  scroll = false,
  padded = true,
  maxWidth = CONTENT_MAX_WIDTH,
  style,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  maxWidth?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const styles = useStyles();
  const width: ViewStyle = { width: "100%", maxWidth, alignSelf: "center" };
  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[padded && { paddingHorizontal: spacing.lg }, { paddingBottom: spacing.xxl * 2, flexGrow: 1 }, width, style]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, padded && { paddingHorizontal: spacing.lg }, width, style]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Header({
  title,
  subtitle,
  onBack,
  right,
  brand,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  /** Shows the Inventori logo row above the page title. */
  brand?: boolean;
}) {
  const styles = useStyles();
  const { colors, typography } = useTheme();
  // On wide web the sidebar already shows the brand, so the in-page row is hidden.
  const hideBrand = useIsWideWeb();
  return (
    <View style={{ marginBottom: spacing.md, paddingTop: hideBrand ? spacing.xl : 0 }}>
      {brand && !hideBrand && (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: spacing.sm, marginBottom: spacing.md }}>
          <BrandMark size="sm" />
        </View>
      )}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {onBack && <IconButton icon="arrow-left" onPress={onBack} variant="ghost" accessibilityLabel="Back" />}
          <View style={{ flex: 1, marginLeft: onBack ? spacing.sm : 0, minWidth: 0 }}>
            <Text style={typography.display} numberOfLines={1}>
              {title}
            </Text>
            {!!subtitle && (
              <Text style={[typography.caption, { marginTop: 2 }]} numberOfLines={1}>
                {subtitle}
              </Text>
            )}
          </View>
        </View>
        <View style={[styles.headerRight, { flexDirection: "row", alignItems: "center", gap: spacing.sm }]}>
          {right}
          <ThemeToggle />
        </View>
      </View>
    </View>
  );
}

/** Light/dark switch available on every screen. Flips the resolved mode. */
export function ThemeToggle() {
  const { resolvedMode, setThemeMode } = useSettings();
  const next = resolvedMode === "dark" ? "light" : "dark";
  return (
    <IconButton
      icon={resolvedMode === "dark" ? "white-balance-sunny" : "weather-night"}
      onPress={() => setThemeMode(next)}
      variant="secondary"
      accessibilityLabel={next === "dark" ? "Switch to dark mode" : "Switch to light mode"}
    />
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const styles = useStyles();
  const { colors, typography } = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <Text style={typography.heading}>{title}</Text>
      {!!action && !!onAction && (
        <TouchableOpacity onPress={onAction} hitSlop={8}>
          <Text style={{ color: colors.primary, fontWeight: "600" }}>{action}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Surfaces                                                            */
/* ------------------------------------------------------------------ */

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const styles = useStyles();
  const body = [styles.card, shadow, style];
  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={body}>
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={body}>{children}</View>;
}

/* ------------------------------------------------------------------ */
/* Controls                                                            */
/* ------------------------------------------------------------------ */

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost" | "soft";

export function Button({
  label,
  onPress,
  variant = "primary",
  icon,
  loading,
  disabled,
  style,
  small,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  const v = buttonVariants(colors)[variant];
  const isDisabled = disabled || loading;
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[styles.button, small && styles.buttonSmall, { backgroundColor: v.bg, borderColor: v.border ?? v.bg }, isDisabled && { opacity: 0.55 }, style]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
          {icon && <MaterialCommunityIcons name={icon} size={small ? 16 : 18} color={v.fg} style={{ marginRight: 6 }} />}
          <Text style={{ color: v.fg, fontWeight: "700", fontSize: small ? 13 : 15, textAlign: "center" }}>{label}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const buttonVariants = (colors: Palette): Record<ButtonVariant, { bg: string; fg: string; border?: string }> => ({
  primary: { bg: colors.primary, fg: colors.onPrimary },
  secondary: { bg: colors.surface, fg: colors.text, border: colors.border },
  danger: { bg: colors.danger, fg: colors.white },
  ghost: { bg: "transparent", fg: colors.textSecondary },
  soft: { bg: colors.primarySoft, fg: colors.primary },
});

export function IconButton({
  icon,
  onPress,
  variant = "secondary",
  color,
  size = 20,
  accessibilityLabel,
}: {
  icon: IconName;
  onPress: () => void;
  variant?: "secondary" | "ghost" | "primary" | "soft" | "danger";
  color?: string;
  size?: number;
  accessibilityLabel?: string;
}) {
  const styles = useStyles();
  const { colors, typography } = useTheme();
  const bg =
    variant === "primary" ? colors.primary : variant === "soft" ? colors.primarySoft : variant === "danger" ? colors.dangerSoft : variant === "ghost" ? "transparent" : colors.surface;
  const fg = color ?? (variant === "primary" ? colors.onPrimary : variant === "danger" ? colors.danger : variant === "soft" ? colors.primary : colors.textSecondary);
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityLabel={accessibilityLabel ?? icon}
      hitSlop={8}
      style={[styles.iconButton, { backgroundColor: bg }, variant === "secondary" && { borderWidth: 1, borderColor: colors.border }]}
    >
      <MaterialCommunityIcons name={icon} size={size} color={fg} />
    </TouchableOpacity>
  );
}

export function Chip({ label, active, onPress, icon, tone = "primary" }: { label: string; active?: boolean; onPress: () => void; icon?: IconName; tone?: "primary" | "warning" | "danger" }) {
  const styles = useStyles();
  const { colors, typography } = useTheme();
  const activeBg = tone === "warning" ? colors.warning : tone === "danger" ? colors.danger : colors.primary;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.chip, active ? { backgroundColor: activeBg, borderColor: activeBg } : { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      {icon && <MaterialCommunityIcons name={icon} size={14} color={active ? colors.onPrimary : colors.textSecondary} style={{ marginRight: 4 }} />}
      <Text style={{ fontSize: 13, fontWeight: "600", color: active ? colors.onPrimary : colors.textSecondary }}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string; icon?: IconName }[]; value: T; onChange: (v: T) => void }) {
  const styles = useStyles();
  const { colors, typography } = useTheme();
  return (
    <View style={styles.segmented}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <TouchableOpacity key={o.value} onPress={() => onChange(o.value)} activeOpacity={0.8} style={[styles.segment, active && styles.segmentActive]}>
            {o.icon && <MaterialCommunityIcons name={o.icon} size={16} color={active ? colors.primary : colors.muted} style={{ marginRight: 4 }} />}
            <Text style={{ fontWeight: "600", fontSize: 13, color: active ? colors.primary : colors.muted }}>{o.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

/** Text field with label, validation message and an automatic show/hide toggle for passwords. */
export function Field({
  label,
  error,
  hint,
  icon,
  right,
  secureTextEntry,
  ...inputProps
}: TextInputProps & {
  label: string;
  error?: string;
  hint?: string;
  icon?: IconName;
  right?: React.ReactNode;
  /** When true, renders a show/hide toggle. */
  secureTextEntry?: boolean;
}) {
  const styles = useStyles();
  const { colors, typography } = useTheme();
  const [focused, setFocused] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;
  return (
    <View style={{ marginBottom: spacing.md }}>
      {!!label && <Text style={styles.fieldLabel}>{label}</Text>}
      <View style={[styles.inputWrap, { borderColor }, focused && { borderWidth: 1.5 }]}>
        {icon && <MaterialCommunityIcons name={icon} size={18} color={focused ? colors.primary : colors.faint} style={{ marginRight: 8 }} />}
        <TextInput
          placeholderTextColor={colors.faint}
          {...inputProps}
          secureTextEntry={!!secureTextEntry && !visible}
          onFocus={(e) => {
            setFocused(true);
            inputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            inputProps.onBlur?.(e);
          }}
          style={[styles.input, Platform.OS === "web" && ({ outlineStyle: "none" } as any), inputProps.multiline && { minHeight: 90, textAlignVertical: "top" }]}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setVisible((v) => !v)} hitSlop={10} accessibilityLabel={visible ? "Hide password" : "Show password"} style={{ paddingLeft: 8 }}>
            <MaterialCommunityIcons name={visible ? "eye-off-outline" : "eye-outline"} size={20} color={colors.muted} />
          </TouchableOpacity>
        )}
        {right}
      </View>
      {!!error ? <Text style={styles.fieldError}>{error}</Text> : !!hint ? <Text style={styles.fieldHint}>{hint}</Text> : null}
    </View>
  );
}

/** Four-segment password strength bar. */
export function PasswordMeter({ strength, visible }: { strength: PasswordStrength; visible: boolean }) {
  const { colors, typography } = useTheme();
  if (!visible) return null;
  const c = colors[strength.color] as string;
  return (
    <View style={{ marginTop: -spacing.xs, marginBottom: spacing.md }}>
      <View style={{ flexDirection: "row", gap: 4 }}>
        {[1, 2, 3, 4].map((n) => (
          <View key={n} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: n <= strength.score ? c : colors.border }} />
        ))}
      </View>
      <Text style={{ fontSize: 12, color: c, fontWeight: "600", marginTop: 4 }}>Password strength: {strength.label}</Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Data display                                                        */
/* ------------------------------------------------------------------ */

const statusMeta = (colors: Palette): Record<StockStatus, { label: string; fg: string; bg: string; icon: IconName }> => ({
  ok: { label: "In stock", fg: colors.success, bg: colors.successSoft, icon: "check-circle" },
  low: { label: "Low stock", fg: colors.warning, bg: colors.warningSoft, icon: "alert-circle" },
  out: { label: "Out of stock", fg: colors.danger, bg: colors.dangerSoft, icon: "close-circle" },
});

export function StatusBadge({ status }: { status: StockStatus }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const m = statusMeta(colors)[status];
  return (
    <View style={[styles.badge, { backgroundColor: m.bg }]}>
      <MaterialCommunityIcons name={m.icon} size={13} color={m.fg} />
      <Text style={{ color: m.fg, fontSize: 12, fontWeight: "700", marginLeft: 4 }}>{m.label}</Text>
    </View>
  );
}

export function Badge({ label, fg, bg }: { label: string; fg?: string; bg?: string }) {
  const styles = useStyles();
  const { colors, typography } = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: bg ?? colors.primarySoft }]}>
      <Text style={{ color: fg ?? colors.primary, fontSize: 12, fontWeight: "600" }}>{label}</Text>
    </View>
  );
}

export function StatTile({
  label,
  value,
  icon,
  tone = "primary",
  onPress,
}: {
  label: string;
  value: string | number;
  icon: IconName;
  tone?: "primary" | "success" | "warning" | "danger" | "info";
  onPress?: () => void;
}) {
  const styles = useStyles();
  const { colors, typography } = useTheme();
  const map = {
    primary: { fg: colors.primary, bg: colors.primarySoft },
    success: { fg: colors.success, bg: colors.successSoft },
    warning: { fg: colors.warning, bg: colors.warningSoft },
    danger: { fg: colors.danger, bg: colors.dangerSoft },
    info: { fg: colors.info, bg: colors.infoSoft },
  }[tone];
  return (
    <Card onPress={onPress} style={styles.statTile}>
      <View style={[styles.statIcon, { backgroundColor: map.bg }]}>
        <MaterialCommunityIcons name={icon} size={18} color={map.fg} />
      </View>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={typography.caption} numberOfLines={1}>
        {label}
      </Text>
    </Card>
  );
}

/** Responsive grid: tiles wrap to as many columns as fit (1 on phones, up to 4 on desktop). */
export function Grid({ children, minWidth = 160 }: { children: React.ReactNode; minWidth?: number }) {
  const styles = useStyles();
  return (
    <View style={styles.grid}>
      {React.Children.map(children, (c) => (c ? <View style={{ minWidth, flexGrow: 1, flexBasis: minWidth }}>{c}</View> : null))}
    </View>
  );
}

export function StockBar({ quantity, minStock, height = 6 }: { quantity: number; minStock: number; height?: number }) {
  const styles = useStyles();
  const { colors, typography } = useTheme();
  const target = Math.max(minStock * 3, quantity, 1);
  const pct = Math.min(100, (quantity / target) * 100);
  const color = quantity <= 0 ? colors.danger : minStock > 0 && quantity <= minStock ? colors.warning : colors.success;
  return (
    <View style={[styles.barTrack, { height }]}>
      <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color, height }]} />
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon: IconName;
  title: string;
  message?: string;
  action?: { label: string; onPress: () => void; icon?: IconName };
}) {
  const styles = useStyles();
  const { colors, typography } = useTheme();
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <MaterialCommunityIcons name={icon} size={30} color={colors.primary} />
      </View>
      <Text style={[typography.heading, { marginTop: spacing.md, textAlign: "center" }]}>{title}</Text>
      {!!message && <Text style={[typography.caption, { textAlign: "center", marginTop: 4, maxWidth: 320 }]}>{message}</Text>}
      {action && <Button label={action.label} icon={action.icon} onPress={action.onPress} style={{ marginTop: spacing.lg, alignSelf: "stretch" }} />}
    </View>
  );
}

export function KeyValue({ label, value, mono, last }: { label: string; value: string; mono?: boolean; last?: boolean }) {
  const styles = useStyles();
  const { colors, typography } = useTheme();
  return (
    <View style={[styles.kv, !last && styles.kvBorder]}>
      <Text style={typography.caption}>{label}</Text>
      <Text
        style={[
          { color: colors.text, fontWeight: "600", fontSize: 14, flexShrink: 1, textAlign: "right", marginLeft: spacing.md },
          mono && ({ fontVariant: ["tabular-nums"] } as TextStyle),
        ]}
        numberOfLines={2}
      >
        {value}
      </Text>
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  const { colors, typography } = useTheme();
  return <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }, style]} />;
}

/* ------------------------------------------------------------------ */
/* Styles: rebuilt whenever the palette changes                        */
/* ------------------------------------------------------------------ */

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    headerLeft: { flexDirection: "row", alignItems: "center", flex: 1, minWidth: 0 },
    headerRight: { flexDirection: "row", alignItems: "center", marginLeft: spacing.sm },
    sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: spacing.xl, marginBottom: spacing.md },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.lg },
    grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -spacing.xs },
    button: { flexDirection: "row", alignItems: "center", justifyContent: "center", height: 50, borderRadius: radius.md, borderWidth: 1, paddingHorizontal: spacing.lg },
    buttonSmall: { height: 38, paddingHorizontal: spacing.md, borderRadius: radius.sm },
    iconButton: { width: 40, height: 40, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
    chip: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, height: 34, borderRadius: radius.pill, borderWidth: 1, marginRight: spacing.sm },
    segmented: { flexDirection: "row", backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: 3, borderWidth: 1, borderColor: colors.border },
    segment: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", height: 36, borderRadius: radius.sm },
    segmentActive: { backgroundColor: colors.surface, ...shadow },
    fieldLabel: { fontSize: 13, fontWeight: "600", color: colors.textSecondary, marginBottom: 6 },
    inputWrap: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surfaceAlt, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: 12, minHeight: 48 },
    input: { flex: 1, fontSize: 15, color: colors.text, paddingVertical: 12, minWidth: 0 },
    fieldError: { color: colors.danger, fontSize: 12, marginTop: 4 },
    fieldHint: { color: colors.faint, fontSize: 12, marginTop: 4 },
    badge: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
    statTile: { flexGrow: 1, padding: spacing.md, margin: spacing.xs },
    statIcon: { width: 34, height: 34, borderRadius: radius.sm, alignItems: "center", justifyContent: "center", marginBottom: spacing.sm },
    statValue: { fontSize: 20, fontWeight: "800", color: colors.text, marginBottom: 2 },
    barTrack: { width: "100%", backgroundColor: colors.border, borderRadius: radius.pill, overflow: "hidden" },
    barFill: { borderRadius: radius.pill },
    empty: { alignItems: "center", paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg },
    emptyIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
    kv: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12 },
    kvBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  });

/** Styles for the current theme. Rebuilt only when the palette changes. */
export function useStyles() {
  const { colors } = useTheme();
  return useMemo(() => makeStyles(colors), [colors]);
}
