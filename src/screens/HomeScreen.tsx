// Dashboard: at-a-glance KPIs, quick actions, attention list and recent activity.
import React, { useContext, useMemo } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AuthContext } from "../contexts/AuthContext";
import { InventoryContext } from "../contexts/InventoryContext";
import { useSettings } from "../contexts/SettingsContext";
import { Card, EmptyState, Grid, Header, IconButton, Screen, SectionHeader, StatTile, StatusBadge, StockBar, Divider } from "../components/ui";
import { MovementRow } from "../components/MovementRow";
import { radius, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { stockStatus } from "../types";
import { formatNumber } from "../utils/format";
import { splitName } from "../utils/validators";

export default function HomeScreen({ navigation }: any) {
  const { colors, typography } = useTheme();
  const { user } = useContext(AuthContext);
  const { stats, items, transactions, lowStockItems, outOfStockItems, loading } = useContext(InventoryContext);
  const { money } = useSettings();

  const attention = useMemo(() => [...outOfStockItems, ...lowStockItems].slice(0, 5), [outOfStockItems, lowStockItems]);
  const recent = transactions.slice(0, 5);

  const firstName = splitName(user?.displayName ?? "").firstName || user?.email?.split("@")[0] || "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const attentionCount = stats.lowStockCount + stats.outOfStockCount;

  return (
    <Screen scroll>
      <Header
        brand
        title={`${greeting}, ${firstName}`}
        subtitle={user?.email ?? undefined}
        right={<IconButton icon="bell-outline" variant="secondary" onPress={() => navigation.navigate("Alerts")} accessibilityLabel="Alerts" />}
      />

      {/* Hero stock value */}
      <Card style={{ backgroundColor: colors.heroBg, borderColor: colors.heroBorder }}>
        <Text style={{ color: colors.heroText, opacity: 0.75, fontSize: 13, fontWeight: "600" }}>Total stock value</Text>
        <Text style={{ color: colors.heroText, fontSize: 34, fontWeight: "800", marginTop: 4 }}>{money(stats.totalValue)}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: spacing.md, gap: spacing.sm }}>
          <HeroPill label="Units" value={formatNumber(stats.totalUnits)} />
          <HeroPill label="Cost" value={money(stats.totalCost)} />
          <HeroPill label="Margin" value={money(stats.potentialProfit)} />
        </View>
      </Card>

      {/* KPI grid: wraps to 2 columns on phones, 4 on desktop */}
      <View style={{ marginTop: spacing.md }}>
        <Grid minWidth={150}>
          <StatTile label="Products" value={formatNumber(stats.totalItems)} icon="cube-outline" tone="info" onPress={() => navigation.navigate("Inventory")} />
          <StatTile label="Low stock" value={stats.lowStockCount} icon="alert-circle-outline" tone="warning" onPress={() => navigation.navigate("Alerts")} />
          <StatTile label="Out of stock" value={stats.outOfStockCount} icon="close-circle-outline" tone="danger" onPress={() => navigation.navigate("Alerts")} />
          <StatTile label="Needs attention" value={attentionCount} icon="bell-ring-outline" tone="primary" onPress={() => navigation.navigate("Alerts")} />
        </Grid>
      </View>

      {/* Quick actions */}
      <SectionHeader title="Quick actions" />
      <Grid minWidth={120}>
        <QuickAction icon="barcode-scan" label="Scan" onPress={() => navigation.navigate("Scanner")} />
        <QuickAction icon="plus" label="Add item" onPress={() => navigation.navigate("AddEditItem", {})} />
        <QuickAction icon="history" label="Activity" onPress={() => navigation.navigate("Activity")} />
        <QuickAction icon="chart-donut" label="Reports" onPress={() => navigation.navigate("Reports")} />
      </Grid>

      {/* Attention + recent activity sit side by side on wide screens */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -spacing.sm }}>
        <View style={{ flexGrow: 1, flexBasis: 360, minWidth: 0, paddingHorizontal: spacing.sm }}>
          <SectionHeader title="Needs attention" action="View all" onAction={() => navigation.navigate("Alerts")} />
          <Card style={{ padding: 0 }}>
            {loading ? (
              <Text style={{ padding: spacing.lg, color: colors.muted }}>Loading your inventory…</Text>
            ) : attention.length === 0 ? (
              <EmptyState icon="check-decagram-outline" title="All stocked up" message="No items are low or out of stock." />
            ) : (
              attention.map((i, idx) => (
                <View key={i.id}>
                  <TouchableOpacity onPress={() => navigation.navigate("ItemDetail", { id: i.id })} style={{ flexDirection: "row", alignItems: "center", padding: spacing.lg }}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{ fontWeight: "700", color: colors.text, fontSize: 15 }} numberOfLines={1}>{i.name}</Text>
                      <View style={{ marginTop: 6 }}>
                        <StockBar quantity={i.quantity} minStock={i.minStock} />
                      </View>
                    </View>
                    <View style={{ alignItems: "flex-end", marginLeft: spacing.md }}>
                      <Text style={{ fontWeight: "800", fontSize: 16, color: colors.text }}>
                        {formatNumber(i.quantity)} <Text style={{ color: colors.muted, fontWeight: "500", fontSize: 12 }}>{i.unit || "pcs"}</Text>
                      </Text>
                      <View style={{ marginTop: 4 }}>
                        <StatusBadge status={stockStatus(i)} />
                      </View>
                    </View>
                  </TouchableOpacity>
                  {idx < attention.length - 1 && <Divider />}
                </View>
              ))
            )}
          </Card>
        </View>

        <View style={{ flexGrow: 1, flexBasis: 360, minWidth: 0, paddingHorizontal: spacing.sm }}>
          <SectionHeader title="Recent activity" action="History" onAction={() => navigation.navigate("Activity")} />
          <Card>
            {recent.length === 0 ? (
              <EmptyState icon="swap-horizontal" title="No movements yet" message="Stock in, out and counts will show up here." />
            ) : (
              recent.map((tx, idx) => <MovementRow key={tx.id} tx={tx} showItem relative last={idx === recent.length - 1} />)
            )}
          </Card>
        </View>
      </View>

      {items.length === 0 && !loading && (
        <TouchableOpacity
          onPress={() => navigation.navigate("AddEditItem", {})}
          style={{ marginTop: spacing.xl, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1, borderStyle: "dashed", borderColor: colors.primaryRing, alignItems: "center" }}
        >
          <MaterialCommunityIcons name="rocket-launch-outline" size={24} color={colors.primary} />
          <Text style={{ color: colors.primary, fontWeight: "700", marginTop: 6 }}>Add your first product</Text>
        </TouchableOpacity>
      )}
    </Screen>
  );
}

function HeroPill({ label, value }: { label: string; value: string }) {
  const { colors, typography } = useTheme();
  return (
    <View style={{ minWidth: 110, flexGrow: 1, backgroundColor: colors.heroOverlay, borderRadius: radius.md, padding: spacing.sm }}>
      <Text style={{ color: colors.heroText, opacity: 0.75, fontSize: 11, fontWeight: "600" }}>{label}</Text>
      <Text style={{ color: colors.heroText, fontWeight: "700", fontSize: 14, marginTop: 2 }} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

function QuickAction({ icon, label, onPress }: { icon: any; label: string; onPress: () => void }) {
  const { colors, typography } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{ alignItems: "center", paddingVertical: spacing.md, margin: spacing.xs, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border }}
    >
      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" }}>
        <MaterialCommunityIcons name={icon} size={20} color={colors.primary} />
      </View>
      <Text style={{ marginTop: 6, fontSize: 12, fontWeight: "600", color: colors.textSecondary }}>{label}</Text>
    </TouchableOpacity>
  );
}
