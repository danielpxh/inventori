// Reports: value breakdown by category, top products and movement summary.
import React, { useContext, useMemo, useState } from "react";
import { View, Text, ScrollView, Share, Alert, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { InventoryContext } from "../contexts/InventoryContext";
import { useSettings } from "../contexts/SettingsContext";
import { TRANSACTION_HISTORY_LIMIT } from "../services/itemService";
import { Button, Card, EmptyState, Header, KeyValue, Screen, SectionHeader, Segmented, StatTile } from "../components/ui";
import { radius, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { formatNumber, itemsToCsv, transactionsToCsv } from "../utils/format";

type Period = "7" | "30" | "all";

const PALETTE = ["#4D6B2F", "#A3A894", "#3D7A3A", "#B7791F", "#B42318", "#6B5B2E", "#8FAE66", "#6F7663"];

export default function ReportsScreen({ navigation }: any) {
  const { colors, typography } = useTheme();
  const { items, transactions, movementTotals, dayStats, stats } = useContext(InventoryContext);
  const { money } = useSettings();
  const [period, setPeriod] = useState<Period>("30");

  // Period totals come from stored per-day stats (exact); "all time" from the stored totals.
  const movement = useMemo(() => {
    if (period === "all") {
      const { totalIn, totalOut, totalMovements } = movementTotals;
      return { inUnits: totalIn, outUnits: totalOut, count: totalMovements, net: totalIn - totalOut };
    }
    const days = Number(period);
    const cutoff = new Date(Date.now() - (days - 1) * 24 * 3600 * 1000).toISOString().slice(0, 10);
    let inUnits = 0;
    let outUnits = 0;
    let count = 0;
    for (const d of dayStats) {
      if (d.day < cutoff) continue;
      inUnits += d.in;
      outUnits += d.out;
      count += d.movements;
    }
    return { inUnits, outUnits, count, net: inUnits - outUnits };
  }, [period, movementTotals, dayStats]);

  const byCategory = useMemo(() => {
    const map = new Map<string, { value: number; units: number; count: number }>();
    for (const i of items) {
      const key = i.category || "Uncategorised";
      const cur = map.get(key) ?? { value: 0, units: 0, count: 0 };
      cur.value += i.quantity * (i.price || 0);
      cur.units += i.quantity;
      cur.count += 1;
      map.set(key, cur);
    }
    return Array.from(map.entries())
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.value - a.value);
  }, [items]);

  const topProducts = useMemo(
    () =>
      [...items]
        .map((i) => ({ item: i, value: i.quantity * (i.price || 0) }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5),
    [items]
  );

  const totalCategoryValue = byCategory.reduce((s, c) => s + c.value, 0);

  const exportInventory = async () => {
    if (items.length === 0) return Alert.alert("Nothing to export", "Add some products first.");
    await Share.share({ title: "inventory.csv", message: itemsToCsv(items) }).catch(() => Alert.alert("Export failed"));
  };
  const exportMovements = async () => {
    const list = period === "all" ? transactions : transactions.filter((t) => new Date(t.createdAt).getTime() >= Date.now() - Number(period) * 24 * 3600 * 1000);
    if (list.length === 0) return Alert.alert("Nothing to export", "No movements in this period.");
    if (transactions.length >= TRANSACTION_HISTORY_LIMIT) {
      Alert.alert("Partial export", "The export includes the latest " + TRANSACTION_HISTORY_LIMIT + " movements only.");
    }
    await Share.share({ title: "movements.csv", message: transactionsToCsv(list) }).catch(() => Alert.alert("Export failed"));
  };

  return (
    <Screen scroll>
      <Header brand title="Reports" subtitle="Insights across your inventory" />

      <Segmented
        options={[
          { value: "7", label: "7 days" },
          { value: "30", label: "30 days" },
          { value: "all", label: "All time" },
        ]}
        value={period}
        onChange={setPeriod}
      />

      <View style={{ flexDirection: "row", marginTop: spacing.md }}>
        <StatTile label="Units received" value={`+${formatNumber(movement.inUnits)}`} icon="arrow-down-bold-circle-outline" tone="success" />
        <StatTile label="Units issued" value={`-${formatNumber(movement.outUnits)}`} icon="arrow-up-bold-circle-outline" tone="danger" />
      </View>
      <View style={{ flexDirection: "row" }}>
        <StatTile label="Net change" value={`${movement.net >= 0 ? "+" : ""}${formatNumber(movement.net)}`} icon="swap-vertical" tone="info" />
        <StatTile label="Movements" value={formatNumber(movement.count)} icon="format-list-bulleted" tone="primary" />
      </View>

      <SectionHeader title="Value by category" />
      <Card>
        {byCategory.length === 0 ? (
          <EmptyState icon="chart-donut" title="No data yet" message="Add products to see how value is spread." />
        ) : (
          byCategory.map((c, idx) => {
            const pct = totalCategoryValue > 0 ? (c.value / totalCategoryValue) * 100 : 0;
            const color = PALETTE[idx % PALETTE.length];
            return (
              <View key={c.name} style={{ marginBottom: idx === byCategory.length - 1 ? 0 : spacing.md }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <View style={{ flexDirection: "row", alignItems: "center", flex: 1, minWidth: 0 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color, marginRight: 8 }} />
                    <Text style={{ fontWeight: "600", color: colors.text, flexShrink: 1 }} numberOfLines={1}>
                      {c.name}
                    </Text>
                  </View>
                  <Text style={{ fontWeight: "700", color: colors.text }}>{money(c.value)}</Text>
                </View>
                <View style={{ height: 8, borderRadius: radius.pill, backgroundColor: colors.border, marginTop: 6, overflow: "hidden" }}>
                  <View style={{ width: `${Math.max(pct, 2)}%`, height: 8, backgroundColor: color, borderRadius: radius.pill }} />
                </View>
                <Text style={[typography.caption, { marginTop: 4 }]}>
                  {pct.toFixed(1)}% · {c.count} {c.count === 1 ? "product" : "products"} · {formatNumber(c.units)} units
                </Text>
              </View>
            );
          })
        )}
      </Card>

      <SectionHeader title="Top products by value" />
      <Card>
        {topProducts.length === 0 ? (
          <Text style={typography.caption}>No products yet.</Text>
        ) : (
          topProducts.map(({ item, value }, idx) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => navigation.navigate("ItemDetail", { id: item.id })}
              style={{ flexDirection: "row", alignItems: "center", paddingVertical: spacing.sm, borderBottomWidth: idx === topProducts.length - 1 ? 0 : 1, borderBottomColor: colors.border }}
            >
              <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center", marginRight: spacing.md }}>
                <Text style={{ color: colors.primary, fontWeight: "800", fontSize: 12 }}>{idx + 1}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontWeight: "600", color: colors.text }} numberOfLines={1}>{item.name}</Text>
                <Text style={typography.caption}>{formatNumber(item.quantity)} {item.unit || "pcs"}</Text>
              </View>
              <Text style={{ fontWeight: "700", color: colors.text }}>{money(value)}</Text>
              <MaterialCommunityIcons name="chevron-right" size={18} color={colors.faint} />
            </TouchableOpacity>
          ))
        )}
      </Card>

      <SectionHeader title="Totals" />
      <Card>
        <KeyValue label="Products" value={formatNumber(stats.totalItems)} />
        <KeyValue label="Units on hand" value={formatNumber(stats.totalUnits)} />
        <KeyValue label="Inventory at cost" value={money(stats.totalCost)} />
        <KeyValue label="Inventory at price" value={money(stats.totalValue)} />
        <KeyValue label="Potential margin" value={money(stats.potentialProfit)} last />
      </Card>

      <SectionHeader title="Export" />
      <View style={{ gap: 10 }}>
        <Button label="Inventory list (CSV)" icon="file-delimited-outline" variant="secondary" onPress={exportInventory} />
        <Button label="Movements in period (CSV)" icon="file-delimited-outline" variant="secondary" onPress={exportMovements} />
      </View>
    </Screen>
  );
}
