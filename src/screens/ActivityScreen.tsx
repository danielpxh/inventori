// Activity log: every stock movement across the inventory, filterable by type.
import React, { useContext, useMemo, useState } from "react";
import { View, Text, FlatList, Share, Alert, TextInput } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { InventoryContext } from "../contexts/InventoryContext";
import { MovementRow } from "../components/MovementRow";
import { Card, Chip, EmptyState, Header, IconButton, Screen, StatTile } from "../components/ui";
import { spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { StockMovementType, StockTransaction } from "../types";
import { formatNumber, transactionsToCsv } from "../utils/format";

type TypeFilter = "all" | StockMovementType;

const FILTERS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "in", label: "In" },
  { value: "out", label: "Out" },
  { value: "adjust", label: "Counts" },
];

export default function ActivityScreen({ navigation }: any) {
  const { colors, typography } = useTheme();
  const { transactions } = useContext(InventoryContext);
  const [filter, setFilter] = useState<TypeFilter>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((t) => {
      if (filter !== "all" && t.type !== filter) return false;
      if (!q) return true;
      return (t.itemName ?? "").toLowerCase().includes(q) || (t.reason ?? "").toLowerCase().includes(q);
    });
  }, [transactions, filter, query]);

  const totals = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
    let inUnits = 0;
    let outUnits = 0;
    for (const t of transactions) {
      if (new Date(t.createdAt).getTime() < weekAgo) continue;
      if (t.change > 0) inUnits += t.change;
      else outUnits += -t.change;
    }
    return { inUnits, outUnits };
  }, [transactions]);

  const exportCsv = async () => {
    if (filtered.length === 0) return;
    try {
      await Share.share({ title: "activity.csv", message: transactionsToCsv(filtered) });
    } catch {
      Alert.alert("Export failed", "Could not share the activity log.");
    }
  };

  return (
    <Screen>
      <Header
        title="Activity"
        subtitle={`${transactions.length} movements recorded`}
        onBack={() => navigation.goBack()}
        right={<IconButton icon="export-variant" onPress={exportCsv} accessibilityLabel="Export activity" />}
      />

      <FlatList
        data={filtered}
        keyExtractor={(t: StockTransaction) => t.id!}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: spacing.xxl * 2 }}
        ListHeaderComponent={
          <View>
            <View style={{ flexDirection: "row", marginHorizontal: -spacing.xs }}>
              <StatTile label="Units in · 7d" value={`+${formatNumber(totals.inUnits)}`} icon="arrow-down-bold" tone="success" />
              <StatTile label="Units out · 7d" value={`-${formatNumber(totals.outUnits)}`} icon="arrow-up-bold" tone="danger" />
            </View>

            <View style={{ backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, height: 44, marginTop: spacing.md }}>
              <MaterialCommunityIcons name="magnify" size={20} color={colors.faint} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search item or note"
                placeholderTextColor={colors.faint}
                autoCapitalize="none"
                style={{ flex: 1, marginLeft: 8, fontSize: 15, color: colors.text }}
              />
            </View>

            <View style={{ flexDirection: "row", marginTop: spacing.md, marginBottom: spacing.sm }}>
              {FILTERS.map((f) => (
                <Chip key={f.value} label={f.label} active={filter === f.value} onPress={() => setFilter(f.value)} />
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="history"
            title={transactions.length === 0 ? "No activity yet" : "No matching movements"}
            message={transactions.length === 0 ? "Every stock in, out and count is logged here automatically." : "Try a different filter or search."}
          />
        }
        renderItem={({ item, index }) => (
          <View style={{ backgroundColor: colors.surface, paddingHorizontal: spacing.lg, borderLeftWidth: 1, borderRightWidth: 1, borderColor: colors.border }}>
            <MovementRow tx={item} showItem last={index === filtered.length - 1} />
          </View>
        )}
      />
    </Screen>
  );
}

