// Product detail: stock level, pricing, details, movement history and actions.
import React, { useContext, useEffect, useMemo, useState } from "react";
import { View, Text, Alert, TouchableOpacity } from "react-native";
import { InventoryContext } from "../contexts/InventoryContext";
import { useSettings } from "../contexts/SettingsContext";
import StockAdjustModal from "../components/StockAdjustModal";
import { MovementRow } from "../components/MovementRow";
import { Button, Card, EmptyState, Header, KeyValue, Screen, SectionHeader, StatusBadge, StockBar, Badge } from "../components/ui";
import { radius, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { StockMovementType, StockTransaction, stockStatus, suggestedReorder } from "../types";
import { formatDate, formatNumber } from "../utils/format";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function ItemDetailScreen({ route, navigation }: any) {
  const { colors, typography } = useTheme();
  const { id } = route.params;
  const { getItemById, deleteItem, subscribeHistory, canEdit } = useContext(InventoryContext);
  const { money } = useSettings();
  const [history, setHistory] = useState<StockTransaction[]>([]);
  const [adjust, setAdjust] = useState<{ open: boolean; type: StockMovementType }>({ open: false, type: "in" });
  const [busyDelete, setBusyDelete] = useState(false);

  const item = getItemById(id);

  useEffect(() => {
    if (!id) return;
    const unsub = subscribeHistory(id, setHistory);
    return () => unsub();
  }, [id]);

  const margin = useMemo(() => {
    if (!item || !item.price) return null;
    return ((item.price - (item.cost || 0)) / item.price) * 100;
  }, [item]);

  if (!item) {
    return (
      <Screen>
        <Header title="Product" onBack={() => navigation.goBack()} />
        <EmptyState icon="package-variant-remove" title="Product not found" message="It may have been deleted." />
      </Screen>
    );
  }

  const status = stockStatus(item);
  const reorder = suggestedReorder(item);

  const handleDelete = () => {
    Alert.alert("Delete product", `Delete "${item.name}"? Its stock history stays in the activity log.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setBusyDelete(true);
            await deleteItem(id);
            navigation.goBack();
          } catch (err: any) {
            setBusyDelete(false);
            Alert.alert("Error", err?.message ?? "Could not delete.");
          }
        },
      },
    ]);
  };

  const openAdjust = (type: StockMovementType) => setAdjust({ open: true, type });

  return (
    <Screen scroll>
      <Header
        title={item.name}
        subtitle={[item.category, item.sku].filter(Boolean).join(" · ") || undefined}
        onBack={() => navigation.goBack()}
        right={
          canEdit ? (
            <TouchableOpacity onPress={() => navigation.navigate("AddEditItem", { id })} style={{ paddingHorizontal: 12, height: 36, borderRadius: radius.md, backgroundColor: colors.primarySoft, justifyContent: "center" }}>
              <Text style={{ color: colors.primary, fontWeight: "700" }}>Edit</Text>
            </TouchableOpacity>
          ) : undefined
        }
      />

      {/* Stock hero */}
      <Card>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View>
            <Text style={typography.overline}>On hand</Text>
            <View style={{ flexDirection: "row", alignItems: "flex-end", marginTop: 4 }}>
              <Text style={{ fontSize: 40, fontWeight: "800", color: colors.text }}>{formatNumber(item.quantity)}</Text>
              <Text style={{ fontSize: 15, color: colors.muted, marginLeft: 6, marginBottom: 8 }}>{item.unit || "pcs"}</Text>
            </View>
          </View>
          <StatusBadge status={status} />
        </View>
        <View style={{ marginTop: spacing.md }}>
          <StockBar quantity={item.quantity} minStock={item.minStock} height={8} />
          <Text style={[typography.caption, { marginTop: 6 }]}>
            Minimum level {formatNumber(item.minStock)} {item.unit || "pcs"}
            {reorder > 0 ? ` · suggested order ${formatNumber(reorder)}` : ""}
          </Text>
        </View>

        <View style={{ flexDirection: "row", marginTop: spacing.lg, marginHorizontal: -spacing.xs }}>
          <ActionButton icon="arrow-down-bold-circle-outline" label="Stock in" tone="success" onPress={() => openAdjust("in")} />
          <ActionButton icon="arrow-up-bold-circle-outline" label="Stock out" tone="danger" onPress={() => openAdjust("out")} disabled={item.quantity <= 0} />
          <ActionButton icon="clipboard-check-outline" label="Count" tone="info" onPress={() => openAdjust("adjust")} />
        </View>
      </Card>

      {/* Value & pricing */}
      <SectionHeader title="Value & pricing" />
      <Card style={{ flexDirection: "row", padding: 0 }}>
        <Metric label="Stock value" value={money(item.quantity * (item.price || 0))} />
        <View style={{ width: 1, backgroundColor: colors.border }} />
        <Metric label="Unit price" value={money(item.price || 0)} />
        <View style={{ width: 1, backgroundColor: colors.border }} />
        <Metric label="Unit cost" value={money(item.cost || 0)} />
      </Card>
      {margin !== null && (
        <Text style={[typography.caption, { marginTop: spacing.sm }]}>
          Margin {margin.toFixed(1)}% · potential profit {money(item.quantity * ((item.price || 0) - (item.cost || 0)))}
        </Text>
      )}

      {/* Details */}
      <SectionHeader title="Details" />
      <Card>
        <KeyValue label="SKU" value={item.sku || "—"} />
        <KeyValue label="Barcode" value={item.barcode || "—"} mono />
        <KeyValue label="Category" value={item.category || "—"} />
        <KeyValue label="Supplier" value={item.supplier || "—"} />
        <KeyValue label="Location" value={item.location || "—"} />
        <KeyValue label="Unit" value={item.unit || "pcs"} />
        <KeyValue label="Min stock" value={formatNumber(item.minStock)} />
        <KeyValue label="Last updated" value={formatDate(item.lastUpdated)} last={!item.notes} />
        {!!item.notes && <KeyValue label="Notes" value={item.notes} last />}
      </Card>

      {/* History */}
      <SectionHeader title="Stock history" />
      <Card>
        {history.length === 0 ? (
          <EmptyState icon="history" title="No movements yet" message="Stock changes for this product appear here." />
        ) : (
          history.map((tx, idx) => <MovementRow key={tx.id} tx={tx} last={idx === history.length - 1} />)
        )}
      </Card>

      {/* Danger zone */}
      <View style={{ marginTop: spacing.xl, gap: 10 }}>
        {canEdit && <Button label="Duplicate product" icon="content-copy" variant="secondary" onPress={() => navigation.navigate("AddEditItem", { duplicateOf: id })} />}
        {canEdit && <Button label="Delete product" icon="trash-can-outline" variant="danger" onPress={handleDelete} loading={busyDelete} />}
      </View>

      <StockAdjustModal
        visible={adjust.open}
        itemId={id}
        itemName={item.name}
        unit={item.unit || "pcs"}
        currentQuantity={item.quantity}
        initialType={adjust.type}
        onClose={() => setAdjust({ ...adjust, open: false })}
      />
    </Screen>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  const { colors, typography } = useTheme();
  return (
    <View style={{ flex: 1, padding: spacing.md }}>
      <Text style={typography.caption} numberOfLines={1}>{label}</Text>
      <Text style={{ fontSize: 15, fontWeight: "800", color: colors.text, marginTop: 4 }} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

function ActionButton({
  icon,
  label,
  tone,
  onPress,
  disabled,
}: {
  icon: any;
  label: string;
  tone: "success" | "danger" | "info";
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors, typography } = useTheme();
  const fg = tone === "success" ? colors.success : tone === "danger" ? colors.danger : colors.info;
  const bg = tone === "success" ? colors.successSoft : tone === "danger" ? colors.dangerSoft : colors.infoSoft;
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      style={{ flex: 1, marginHorizontal: spacing.xs, alignItems: "center", paddingVertical: spacing.md, borderRadius: radius.md, backgroundColor: bg, opacity: disabled ? 0.4 : 1 }}
    >
      <MaterialCommunityIcons name={icon} size={22} color={fg} />
      <Text style={{ color: fg, fontWeight: "700", fontSize: 12, marginTop: 4 }}>{label}</Text>
    </TouchableOpacity>
  );
}
