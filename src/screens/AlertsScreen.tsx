// Alerts: low and out-of-stock products with suggested reorder quantities.
import React, { useContext, useMemo } from "react";
import { View, Text, TouchableOpacity, Share, Alert, ScrollView } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { InventoryContext } from "../contexts/InventoryContext";
import { useSettings } from "../contexts/SettingsContext";
import { Button, Card, EmptyState, Header, Screen, StatusBadge, StockBar, Divider } from "../components/ui";
import { radius, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { suggestedReorder, stockStatus } from "../types";
import { formatNumber, reorderToCsv } from "../utils/format";

export default function AlertsScreen({ navigation }: any) {
  const { colors, typography } = useTheme();
  const { outOfStockItems, lowStockItems } = useContext(InventoryContext);
  const { money } = useSettings();

  const rows = useMemo(
    () =>
      [...outOfStockItems, ...lowStockItems].map((item) => ({
        item,
        order: suggestedReorder(item),
        cost: suggestedReorder(item) * (item.cost || 0),
      })),
    [outOfStockItems, lowStockItems]
  );
  const totalCost = rows.reduce((s, r) => s + r.cost, 0);

  const exportList = async () => {
    if (rows.length === 0) return;
    try {
      await Share.share({ title: "reorder.csv", message: reorderToCsv(rows) });
    } catch {
      Alert.alert("Export failed", "Could not share the reorder list.");
    }
  };

  return (
    <Screen>
      <Header
        title="Alerts"
        subtitle={rows.length ? `${rows.length} products need restocking` : "Nothing to restock"}
        onBack={() => navigation.goBack()}
      />

      {rows.length === 0 ? (
        <EmptyState icon="shield-check-outline" title="You're all stocked" message="Every product is above its minimum level." />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxl * 2 }} showsVerticalScrollIndicator={false}>
          <Card style={{ flexDirection: "row", padding: 0, marginBottom: spacing.md }}>
            <Summary label="Out of stock" value={String(outOfStockItems.length)} color={colors.danger} />
            <View style={{ width: 1, backgroundColor: colors.border }} />
            <Summary label="Low stock" value={String(lowStockItems.length)} color={colors.warning} />
            <View style={{ width: 1, backgroundColor: colors.border }} />
            <Summary label="Est. reorder" value={money(totalCost)} color={colors.primary} />
          </Card>

          <Card style={{ padding: 0 }}>
            {rows.map(({ item, order }, idx) => (
              <View key={item.id}>
                <TouchableOpacity
                  onPress={() => navigation.navigate("ItemDetail", { id: item.id })}
                  style={{ padding: spacing.lg }}
                  activeOpacity={0.7}
                >
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ fontWeight: "700", fontSize: 15, color: colors.text, flex: 1, marginRight: spacing.sm }} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <StatusBadge status={stockStatus(item)} />
                  </View>
                  <View style={{ marginTop: 8 }}>
                    <StockBar quantity={item.quantity} minStock={item.minStock} />
                  </View>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
                    <Text style={typography.caption}>
                      {formatNumber(item.quantity)} / min {formatNumber(item.minStock)} {item.unit || "pcs"}
                    </Text>
                    <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 13 }}>
                      Order {formatNumber(order)} {item.unit || "pcs"}
                    </Text>
                  </View>
                  {!!item.supplier && (
                    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
                      <MaterialCommunityIcons name="truck-outline" size={13} color={colors.faint} />
                      <Text style={{ color: colors.muted, fontSize: 12, marginLeft: 4 }}>{item.supplier}</Text>
                    </View>
                  )}
                </TouchableOpacity>
                {idx < rows.length - 1 && <Divider />}
              </View>
            ))}
          </Card>

          <Button label="Export reorder list" icon="export-variant" onPress={exportList} style={{ marginTop: spacing.lg }} />
          <Text style={[typography.caption, { textAlign: "center", marginTop: spacing.md }]}>
            Suggested order brings each product back to twice its minimum level.
          </Text>
        </ScrollView>
      )}
    </Screen>
  );
}

function Summary({ label, value, color }: { label: string; value: string; color: string }) {
  const { colors, typography } = useTheme();
  return (
    <View style={{ flex: 1, padding: spacing.md }}>
      <Text style={typography.caption} numberOfLines={1}>{label}</Text>
      <Text style={{ fontSize: 17, fontWeight: "800", color, marginTop: 4 }} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}
