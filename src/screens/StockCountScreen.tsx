// Stock count: enter counted quantities for many products, then record the differences.
import React, { useContext, useMemo, useState } from "react";
import { View, Text, TextInput, ScrollView } from "react-native";
import { InventoryContext } from "../contexts/InventoryContext";
import { Button, Card, Header, Screen } from "../components/ui";
import { radius, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { formatNumber } from "../utils/format";
import { InventoryItem } from "../types";

export default function StockCountScreen({ navigation }: any) {
  const { colors, typography } = useTheme();
  const { items, adjustStock } = useContext(InventoryContext);
  const [counts, setCounts] = useState<Record<string, string>>({});
  const [category, setCategory] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string>("");

  const categories = useMemo(() => Array.from(new Set(items.map((i) => i.category).filter(Boolean))).sort(), [items]);

  const rows = useMemo(
    () =>
      [...items]
        .filter((i) => !category || i.category === category)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [items, category]
  );

  // Only rows with a counted value that differs from the system quantity are recorded.
  const changes = useMemo(() => {
    const list: { item: InventoryItem; counted: number; change: number }[] = [];
    for (const item of items) {
      const raw = counts[item.id ?? ""];
      if (raw === undefined || raw.trim() === "") continue;
      const counted = Number(raw);
      if (Number.isNaN(counted) || counted < 0) continue;
      const change = counted - item.quantity;
      if (change !== 0) list.push({ item, counted, change });
    }
    return list;
  }, [items, counts]);

  const invalid = Object.values(counts).some((v) => v.trim() !== "" && (Number.isNaN(Number(v)) || Number(v) < 0));

  const save = async () => {
    if (changes.length === 0) {
      setStatus("Nothing to record. Enter counted quantities that differ from the system.");
      return;
    }
    setBusy(true);
    let done = 0;
    try {
      // Each product is recorded as its own adjustment, so the history shows every change.
      for (const { item, counted } of changes) {
        setStatus(`Recording ${done + 1} of ${changes.length}…`);
        await adjustStock(item.id ?? "", "adjust", counted - item.quantity, "Stock count");
        done += 1;
      }
      setCounts({});
      setStatus(`Recorded ${done} adjustments.`);
    } catch (e: any) {
      setStatus(`Stopped after ${done} of ${changes.length}: ${e?.message ?? "unknown error"}. Check the history before retrying.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <Header title="Stock count" subtitle="Enter what you counted" onBack={() => navigation.goBack()} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
        {["", ...categories].map((c) => {
          const active = category === c;
          return (
            <Button
              key={c || "all"}
              label={c || "All categories"}
              variant={active ? "primary" : "secondary"}
              onPress={() => setCategory(c)}
              style={{ marginRight: spacing.sm }}
            />
          );
        })}
      </ScrollView>

      <Card>
        {rows.length === 0 && <Text style={typography.caption}>No products in this view.</Text>}
        {rows.map((item, idx) => {
          const raw = counts[item.id ?? ""] ?? "";
          const counted = raw.trim() === "" ? null : Number(raw);
          const diff = counted === null || Number.isNaN(counted) ? null : counted - item.quantity;
          return (
            <View
              key={item.id}
              style={{ flexDirection: "row", alignItems: "center", paddingVertical: spacing.sm, borderBottomWidth: idx === rows.length - 1 ? 0 : 1, borderBottomColor: colors.border }}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontWeight: "600", color: colors.text }} numberOfLines={1}>{item.name}</Text>
                <Text style={typography.caption}>
                  System {formatNumber(item.quantity)} {item.unit ?? "pcs"}
                  {diff !== null && diff !== 0 ? ` · ${diff > 0 ? "+" : ""}${formatNumber(diff)}` : ""}
                </Text>
              </View>
              <TextInput
                value={raw}
                onChangeText={(t) => setCounts((prev) => ({ ...prev, [item.id ?? ""]: t.replace(/[^0-9.]/g, "") }))}
                keyboardType="decimal-pad"
                placeholder="Count"
                placeholderTextColor={colors.faint}
                accessibilityLabel={`Counted quantity for ${item.name}`}
                style={{ width: 90, marginLeft: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, color: colors.text, backgroundColor: colors.surfaceAlt, textAlign: "right" }}
              />
            </View>
          );
        })}
      </Card>

      <View style={{ marginTop: spacing.lg }}>
        <Text style={typography.caption}>
          {changes.length} product{changes.length === 1 ? "" : "s"} will be adjusted.
        </Text>
        <View style={{ marginTop: spacing.sm }}>
          <Button
            label={busy ? "Recording…" : "Record count"}
            icon="check"
            onPress={save}
            disabled={busy || invalid || changes.length === 0}
            loading={busy}
          />
        </View>
        {!!status && <Text style={[typography.caption, { marginTop: spacing.sm }]}>{status}</Text>}
      </View>
    </Screen>
  );
}
