// Settings: profile, appearance, currency, legal and sign-out.
import React, { useCallback, useContext, useEffect, useState } from "react";
import { Toast, ToastKind } from "../components/Toast";
import { subscribeToIsDeveloper } from "../services/roles";
import { MemberRow, roleLabel, removeMember, setMember, subscribeToMembers } from "../services/workspace";
import { View, Text, TextInput, TouchableOpacity, Alert, Platform } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AuthContext } from "../contexts/AuthContext";
import { CURRENCIES, useSettings } from "../contexts/SettingsContext";
import { InventoryContext } from "../contexts/InventoryContext";
import { BrandMark, Button, Card, Header, KeyValue, Screen, SectionHeader, Segmented } from "../components/ui";
import { radius, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { formatNumber } from "../utils/format";
import { addItemsWithOpeningStock, fetchFullBackup, removeSampleItems } from "../services/itemService";
import { downloadJson, itemsToJson, parseImportText, parseItemsJson, pickImportFile } from "../utils/itemFiles";
import type { NewInventoryItem } from "../types";
import { printLabels } from "../utils/labels";
import sampleItemsFile from "../../sample-data/items.json";
import { splitName } from "../utils/validators";
import { effectiveRate } from "../services/exchangeRates";
import { formatCurrency } from "../utils/format";

/** "5 min ago", "3 h ago", "2 days ago". */
const timeAgo = (ms: number): string => {
  const mins = Math.round((Date.now() - ms) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
};

export default function SettingsScreen({ navigation }: any) {
  const { colors, typography } = useTheme();
  const { user, logout } = useContext(AuthContext);
  const { items, transactions, workspaceId, workspaceRole } = useContext(InventoryContext);
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [memberId, setMemberId] = useState("");
  const [teamStatus, setTeamStatus] = useState("");
  const isWorkspaceOwner = workspaceRole === "owner";

  // Owners see the members of their workspace.
  useEffect(() => {
    if (!user?.uid || !isWorkspaceOwner) return;
    return subscribeToMembers(user.uid, setMembers);
  }, [user?.uid, isWorkspaceOwner]);

  const addMemberAction = async (role: "staff" | "viewer") => {
    const id = memberId.trim();
    if (!user?.uid) return;
    if (!id) return setTeamStatus("Paste the member's ID first.");
    if (id === user.uid) return setTeamStatus("That is your own ID.");
    try {
      await setMember(user.uid, id, role);
      setMemberId("");
      setTeamStatus(`Added as ${role}.`);
    } catch (e: any) {
      setTeamStatus(`Could not add member: ${e?.message ?? "unknown error"}`);
    }
  };

  const removeMemberAction = async (uid: string) => {
    try {
      await removeMember(uid);
      setTeamStatus("Member removed.");
    } catch (e: any) {
      setTeamStatus(`Could not remove member: ${e?.message ?? "unknown error"}`);
    }
  };
  const { baseCode, currencyCode, setCurrencyCode, rate, rateSource, liveRates, manualRates, setManualRate, refreshRates, themeMode, setThemeMode } = useSettings();
  const [manualDraft, setManualDraft] = useState("");
  const [convertAmount, setConvertAmount] = useState("100");
  const [pendingImport, setPendingImport] = useState<{ name: string; items: NewInventoryItem[]; skipped: number } | null>(null);
  const [rateStatus, setRateStatus] = useState("");
  const [ratesBusy, setRatesBusy] = useState(false);
  const [seedStatus, setSeedStatus] = useState("");
  const [seeding, setSeeding] = useState(false);

  /** Runs a developer task and shows its result inline (web's Alert is a no-op). */
  const runDevTask = async (start: string, task: () => Promise<string>) => {
    setSeeding(true);
    setSeedStatus(start);
    try {
      const msg = await task();
      setSeedStatus(msg);
      setToast({ message: msg, kind: "success" });
    } catch (e: any) {
      const msg = `Failed: ${e?.message ?? "Unknown error"}`;
      setSeedStatus(msg);
      setToast({ message: msg, kind: "error" });
    } finally {
      setSeeding(false);
    }
  };
  const hideToast = useCallback(() => setToast(null), []);
  const [toast, setToast] = useState<{ message: string; kind: ToastKind } | null>(null);
  const [isDeveloper, setIsDeveloper] = useState(false);

  // Developer tools are shown only to accounts with roles/{uid}.developer = true.
  useEffect(() => {
    if (!user?.uid) return;
    return subscribeToIsDeveloper(user.uid, setIsDeveloper);
  }, [user?.uid]);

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
          const active = c.code === currencyCode;
          return (
            <TouchableOpacity
              key={c.code}
              onPress={() => setCurrencyCode(c.code)}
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

      {/* Exchange rates */}
      <Card style={{ marginTop: spacing.md }}>
        <Text style={typography.heading}>
          {`1 ${baseCode} = ${rate.toFixed(4)} ${currencyCode}`}
        </Text>
        <Text style={[typography.caption, { marginTop: spacing.xs }]}>
          {rateSource === "manual"
            ? "Using your manual rate."
            : rateSource === "live"
              ? `Live rate, updated ${timeAgo(liveRates!.fetchedAt)}.`
              : "Offline estimate, not live. Refresh to get live rates."}
        </Text>
        <Text style={[typography.caption, { marginTop: spacing.sm }]}>
          Prices are stored in {baseCode}. Reports and item values convert to {currencyCode} using this rate.
        </Text>

        {currencyCode !== baseCode && (
          <View style={{ marginTop: spacing.md }}>
            <Text style={typography.body}>Manual rate (1 {baseCode} in {currencyCode})</Text>
            <TextInput
              value={manualDraft}
              onChangeText={setManualDraft}
              keyboardType="decimal-pad"
              placeholder={String(liveRates?.rates[currencyCode] ?? "")}
              placeholderTextColor={colors.faint}
              style={{ marginTop: spacing.xs, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, color: colors.text, backgroundColor: colors.surfaceAlt }}
            />
            <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm }}>
              <View style={{ flex: 1 }}>
                <Button
                  label="Save manual rate"
                  variant="secondary"
                  onPress={() => {
                    const n = Number(manualDraft.replace(",", "."));
                    if (!(n > 0)) return setRateStatus("Enter a rate above zero.");
                    setManualRate(currencyCode, n);
                    setManualDraft("");
                    setRateStatus("Manual rate saved.");
                  }}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  label="Use live rate"
                  variant="secondary"
                  onPress={() => {
                    setManualRate(currencyCode, null);
                    setRateStatus("Using live rate.");
                  }}
                />
              </View>
            </View>
          </View>
        )}

        <View style={{ marginTop: spacing.md }}>
          <Button
            label={ratesBusy ? "Refreshing…" : "Refresh live rates"}
            icon="refresh"
            variant="secondary"
            disabled={ratesBusy}
            onPress={async () => {
              setRatesBusy(true);
              const ok = await refreshRates();
              setRatesBusy(false);
              setRateStatus(ok ? "Live rates updated." : "Could not reach the rate service. Using the last saved rates.");
            }}
          />
        </View>
        {!!rateStatus && <Text style={[typography.caption, { marginTop: spacing.sm }]}>{rateStatus}</Text>}
        <Text style={[typography.caption, { marginTop: spacing.md }]}>Rates by Exchange Rate API (open.er-api.com).</Text>
      </Card>

      {/* Converter: one USD amount in every supported currency */}
      <SectionHeader title="Converter" />
      <Card>
        <Text style={typography.body}>Amount in {baseCode}</Text>
        <TextInput
          value={convertAmount}
          onChangeText={setConvertAmount}
          keyboardType="decimal-pad"
          placeholder="100"
          placeholderTextColor={colors.faint}
          style={{ marginTop: spacing.xs, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, color: colors.text, backgroundColor: colors.surfaceAlt }}
        />
        {CURRENCIES.map((c, idx) => {
          const amount = Number(convertAmount.replace(",", ".")) || 0;
          const r = effectiveRate(c.code, manualRates, liveRates);
          return (
            <View
              key={c.code}
              style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: spacing.sm, borderBottomWidth: idx === CURRENCIES.length - 1 ? 0 : 1, borderBottomColor: colors.border }}
            >
              <View>
                <Text style={{ fontWeight: "600", color: colors.text }}>{c.code}</Text>
                <Text style={typography.caption}>1 {baseCode} = {r.rate.toFixed(4)} · {r.source}</Text>
              </View>
              <Text style={{ fontWeight: "700", color: colors.text }}>{formatCurrency(amount * r.rate, c.symbol)}</Text>
            </View>
          );
        })}
      </Card>

      {/* Team */}
      <SectionHeader title="Team" />
      <Card>
        {isWorkspaceOwner ? (
          <View style={{ gap: spacing.sm }}>
            <Text style={typography.body}>Your ID. Share it with a staff member so they can be added:</Text>
            <Text selectable style={[typography.caption, { color: colors.text }]}>{user?.uid}</Text>
            <TextInput
              value={memberId}
              onChangeText={setMemberId}
              placeholder="Member's ID"
              placeholderTextColor={colors.faint}
              autoCapitalize="none"
              style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, color: colors.text, backgroundColor: colors.surfaceAlt }}
            />
            <View style={{ flexDirection: "row", gap: spacing.sm }}>
              <View style={{ flex: 1 }}>
                <Button label="Add as staff" variant="secondary" onPress={() => addMemberAction("staff")} />
              </View>
              <View style={{ flex: 1 }}>
                <Button label="Add as viewer" variant="secondary" onPress={() => addMemberAction("viewer")} />
              </View>
            </View>
            {members.length === 0 && <Text style={typography.caption}>No members yet.</Text>}
            {members.map((m) => (
              <View key={m.uid} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[typography.caption, { color: colors.text }]} numberOfLines={1}>{m.uid}</Text>
                  <Text style={typography.caption}>{roleLabel(m.role)}</Text>
                </View>
                <Button label="Remove" variant="ghost" onPress={() => removeMemberAction(m.uid)} />
              </View>
            ))}
            {!!teamStatus && <Text style={typography.caption}>{teamStatus}</Text>}
          </View>
        ) : (
          <Text style={typography.body}>
            You are on a team workspace as {roleLabel(workspaceRole)}. Ask the owner if you need different access.
          </Text>
        )}
      </Card>

      {/* Stock tools */}
      <SectionHeader title="Stock" />
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <LinkRow icon="clipboard-check-outline" label="Stock count" onPress={() => navigation.navigate("StockCount")} />
        <LinkRow
          icon="barcode"
          label="Print barcode labels"
          onPress={() => {
            try {
              const r = printLabels(items);
              setSeedStatus(`Labels: ${r.printed} printed${r.skipped ? `, ${r.skipped} skipped (no barcode or SKU)` : ""}.`);
            } catch (e: any) {
              setSeedStatus(`Labels failed: ${e?.message ?? "unknown error"}`);
            }
          }}
        />
        <LinkRow
          icon="backup-restore"
          label="Export full backup"
          onPress={async () => {
            try {
              setSeedStatus("Preparing backup…");
              const backup = await fetchFullBackup(workspaceId);
              const stamp = new Date().toISOString().slice(0, 10);
              downloadJson(`inventori-backup-${stamp}.json`, backup);
              setSeedStatus(`Backup saved: ${backup.items.length} products, ${backup.transactions.length} movements.`);
            } catch (e: any) {
              setSeedStatus(`Backup failed: ${e?.message ?? "unknown error"}`);
            }
          }}
          last
        />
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
        <KeyValue label="Support" value="support@inventori.com" last />
      </Card>

      {isDeveloper && (
        <>
          <SectionHeader title="Developer" />
          <Card>
            <Text style={typography.caption}>
              Sample items live in sample-data/items.json. Edit that file, then use Import to load your changes.
            </Text>
            <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
              <Button
                label="Remove sample items"
                icon="delete-sweep-outline"
                variant="secondary"
                disabled={seeding}
                onPress={() => runDevTask("Removing SKU-* sample items…", async () => {
                  const r = await removeSampleItems(workspaceId);
                  return `Removed ${r.items} sample items and ${r.movements} opening movements.`;
                })}
              />
              <Button
                label={seeding ? "Working…" : "Load sample items"}
                icon="database-plus"
                variant="secondary"
                disabled={seeding}
                onPress={() => runDevTask("Loading sample-data/items.json…", async () => {
                  const { items: rows, skipped } = parseItemsJson(sampleItemsFile);
                  const n = await addItemsWithOpeningStock(rows, workspaceId);
                  return `Done: ${n} items added with opening stock${skipped ? `, ${skipped} skipped` : ""}. Check Reports.`;
                })}
              />
              <Button
                label="Choose import file (JSON or CSV)"
                icon="file-upload-outline"
                variant="secondary"
                disabled={seeding || Platform.OS !== "web"}
                onPress={async () => {
                  try {
                    const picked = await pickImportFile();
                    const rows = parseItemsJson(parseImportText(picked.name, picked.text));
                    setPendingImport({ name: picked.name, ...rows });
                    setSeedStatus(`Preview ready for ${picked.name}. Confirm to import.`);
                  } catch (e: any) {
                    setSeedStatus(`Failed: ${e?.message ?? "Unknown error"}`);
                    setToast({ message: `Failed: ${e?.message ?? "Unknown error"}`, kind: "error" });
                  }
                }}
              />
              {pendingImport && (
                <View style={{ gap: spacing.sm }}>
                  <Text style={typography.body}>
                    {pendingImport.name}: {pendingImport.items.length} products ready
                    {pendingImport.skipped ? `, ${pendingImport.skipped} rows skipped (no name)` : ""}.
                  </Text>
                  {pendingImport.items.slice(0, 5).map((i, idx) => (
                    <Text key={idx} style={typography.caption} numberOfLines={1}>
                      {i.name} · {i.quantity} {i.unit ?? "pcs"} · SKU {i.sku || "—"}
                    </Text>
                  ))}
                  <Button
                    label={`Import ${pendingImport.items.length} products`}
                    icon="check"
                    disabled={seeding}
                    onPress={() => {
                      const pending = pendingImport;
                      setPendingImport(null);
                      runDevTask("Importing…", async () => {
                        const n = await addItemsWithOpeningStock(pending.items, workspaceId);
                        return `Imported ${n} products${pending.skipped ? `, ${pending.skipped} skipped` : ""}.`;
                      });
                    }}
                  />
                  <Button label="Cancel import" variant="ghost" onPress={() => setPendingImport(null)} />
                </View>
              )}
              <Button
                label="Export items as JSON"
                icon="file-download-outline"
                variant="secondary"
                disabled={seeding || Platform.OS !== "web" || items.length === 0}
                onPress={() => {
                  const stamp = new Date().toISOString().slice(0, 10);
                  downloadJson(`inventori-items-${stamp}.json`, itemsToJson(items));
                  setSeedStatus(`Exported ${items.length} items.`);
                }}
              />
            </View>
            {!!seedStatus && <Text style={[typography.caption, { marginTop: spacing.sm }]}>{seedStatus}</Text>}
          </Card>
        </>
      )}

      {toast && <Toast message={toast.message} kind={toast.kind} onHide={hideToast} />}

      <View style={{ marginTop: spacing.xl }}>
        <Button label="Sign out" icon="logout" variant="danger" onPress={confirmLogout} />
      </View>
    </Screen>
  );
}

function LinkRow({ icon, label, onPress, last }: { icon: any; label: string; onPress: () => void; last?: boolean }) {
  const { colors, typography } = useTheme();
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
