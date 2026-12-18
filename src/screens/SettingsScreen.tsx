// Settings: profile, appearance, currency, legal and sign-out.
import React, { useContext } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AuthContext } from "../contexts/AuthContext";
import { CURRENCIES, useSettings } from "../contexts/SettingsContext";
import { InventoryContext } from "../contexts/InventoryContext";
import { BrandMark, Button, Card, Header, KeyValue, Screen, SectionHeader, Segmented } from "../components/ui";
import { colors, radius, spacing, typography } from "../theme";
import { formatNumber } from "../utils/format";
import { splitName } from "../utils/validators";

export default function SettingsScreen({ navigation }: any) {
  const { user, logout } = useContext(AuthContext);
  const { items, transactions } = useContext(InventoryContext);
  const { currencySymbol, setCurrencySymbol, themeMode, setThemeMode } = useSettings();

  const displayName = user?.displayName || user?.email || "Signed out";
  const initials = (splitName(user?.displayName ?? "").firstName.charAt(0) || user?.email?.charAt(0) || "?").toUpperCase();

  const confirmLogout = () =>
    Alert.alert("Sign out?", "You'll need to sign in again to see your inventory.", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => logout() },
    ]);

  return (
    <Screen scroll>
      <Header title="Settings" brand subtitle="Preferences and account" />

      {/* Profile */}
      <Card onPress={() => navigation.navigate("Profile")} style={{ flexDirection: "row", alignItems: "center" }}>
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: colors.white, fontSize: 20, fontWeight: "800" }}>{initials}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: spacing.md, minWidth: 0 }}>
          <Text style={typography.heading} numberOfLines={1}>{displayName}</Text>
          {!!user?.displayName && <Text style={typography.caption} numberOfLines={1}>{user.email}</Text>}
          <Text style={[typography.caption, { marginTop: 2 }]}>
            {formatNumber(items.length)} products · {formatNumber(transactions.length)} movements
          </Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={22} color={colors.faint} />
      </Card>

      {/* Appearance */}
      <SectionHeader title="Appearance" />
      <Card>
        <Segmented
          options={[
            { value: "light", label: "Light", icon: "white-balance-sunny" },
            { value: "dark", label: "Dark", icon: "moon-waning-crescent" },
            { value: "system", label: "System", icon: "theme-light-dark" },
          ]}
          value={themeMode}
          onChange={setThemeMode}
        />
        <Text style={[typography.caption, { marginTop: spacing.md }]}>
          {themeMode === "system" ? "Follows your device's light or dark setting." : `Always ${themeMode} mode.`}
        </Text>
      </Card>

      {/* Currency */}
      <SectionHeader title="Currency" />
      <Card style={{ padding: 0, overflow: "hidden" }}>
        {CURRENCIES.map((c, idx) => {
          const active = c.symbol === currencySymbol;
          return (
            <TouchableOpacity
              key={c.code}
              onPress={() => setCurrencySymbol(c.symbol)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 14,
                paddingHorizontal: spacing.lg,
                borderBottomWidth: idx === CURRENCIES.length - 1 ? 0 : 1,
                borderBottomColor: colors.border,
              }}
            >
              <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: active ? colors.primarySoft : colors.surfaceAlt, alignItems: "center", justifyContent: "center", marginRight: spacing.md }}>
                <Text style={{ fontWeight: "800", color: active ? colors.primary : colors.textSecondary }}>{c.symbol}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "600", color: colors.text }}>{c.label}</Text>
                <Text style={typography.caption}>{c.code}</Text>
              </View>
              {active && <MaterialCommunityIcons name="check-circle" size={22} color={colors.primary} />}
            </TouchableOpacity>
          );
        })}
      </Card>

      {/* Legal */}
      <SectionHeader title="Legal & privacy" />
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <LinkRow icon="shield-lock-outline" label="Privacy Policy" onPress={() => navigation.navigate("Legal", { doc: "privacy" })} />
        <LinkRow icon="file-document-outline" label="Terms of Service" onPress={() => navigation.navigate("Legal", { doc: "terms" })} last />
      </Card>

      {/* About */}
      <SectionHeader title="About" />
      <Card>
        <View style={{ marginBottom: spacing.md }}>
          <BrandMark size="md" />
        </View>
        <KeyValue label="Version" value="1.0.0" />
        <KeyValue label="Data" value="Synced in real time" />
        <KeyValue label="Support" value="[SUPPORT EMAIL]" last />
      </Card>

      <View style={{ marginTop: spacing.xl }}>
        <Button label="Sign out" icon="logout" variant="danger" onPress={confirmLogout} />
      </View>
    </Screen>
  );
}

function LinkRow({ icon, label, onPress, last }: { icon: any; label: string; onPress: () => void; last?: boolean }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{ flexDirection: "row", alignItems: "center", paddingVertical: 14, paddingHorizontal: spacing.lg, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.border }}
    >
      <MaterialCommunityIcons name={icon} size={20} color={colors.primary} />
      <Text style={{ flex: 1, marginLeft: spacing.md, fontWeight: "600", color: colors.text }}>{label}</Text>
      <MaterialCommunityIcons name="chevron-right" size={20} color={colors.faint} />
    </TouchableOpacity>
  );
}
