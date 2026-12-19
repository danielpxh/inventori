import React, { useContext } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { InventoryItem, stockStatus } from "../types";
import { InventoryContext } from "../contexts/InventoryContext";
import { useSettings } from "../contexts/SettingsContext";
import { StatusBadge, StockBar } from "./ui";
import { radius, shadow, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { formatNumber } from "../utils/format";

interface Props {
  item: InventoryItem;
  onPress: () => void;
}

/** Inventory list row: name, meta, stock level and one-tap +1 / −1 quick adjust. */
export default function ItemCard({ item, onPress }: Props) {
  const { colors, typography } = useTheme();
  const { adjustStock } = useContext(InventoryContext);
  const { money } = useSettings();
  const status = stockStatus(item);

  const quick = async (change: number) => {
    if (!item.id) return;
    if (change < 0 && item.quantity <= 0) return;
    try {
      await adjustStock(item.id, change > 0 ? "in" : "out", change, "Quick adjust");
    } catch {
      /* the list keeps showing the last known quantity */
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding: spacing.lg,
          marginBottom: spacing.md,
        },
        shadow,
      ]}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
        <View style={{ flex: 1, minWidth: 0, paddingRight: spacing.md }}>
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.text }} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }} numberOfLines={1}>
            {[item.category, item.sku && `SKU ${item.sku}`].filter(Boolean).join(" · ") || "—"}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: spacing.sm }}>
            <MaterialCommunityIcons name="map-marker-outline" size={13} color={colors.faint} />
            <Text style={{ fontSize: 12, color: colors.muted, marginLeft: 3, flexShrink: 1 }} numberOfLines={1}>
              {item.location || "No location"}
            </Text>
          </View>
        </View>

        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ fontSize: 20, fontWeight: "800", color: colors.text }}>
            {formatNumber(item.quantity)}
          </Text>
          <Text style={{ fontSize: 11, color: colors.muted, marginTop: -2 }}>{item.unit || "pcs"}</Text>
          <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4, fontWeight: "600" }}>
            {money(item.quantity * (item.price || 0))}
          </Text>
        </View>
      </View>

      <View style={{ marginTop: spacing.md }}>
        <StockBar quantity={item.quantity} minStock={item.minStock} />
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: spacing.md }}>
        <StatusBadge status={status} />
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <QuickButton icon="minus" onPress={() => quick(-1)} disabled={item.quantity <= 0} />
          <Text style={{ width: 36, textAlign: "center", fontWeight: "700", color: colors.text }}>
            {formatNumber(item.quantity)}
          </Text>
          <QuickButton icon="plus" onPress={() => quick(1)} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

function QuickButton({
  icon,
  onPress,
  disabled,
}: {
  icon: "plus" | "minus";
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors, typography } = useTheme();
  return (
    <TouchableOpacity
      onPress={(e) => {
        // Don't let the tap bubble into the row's navigation handler.
        e?.stopPropagation?.();
        onPress();
      }}
      disabled={disabled}
      hitSlop={6}
      style={{
        width: 32,
        height: 32,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: disabled ? colors.surfaceAlt : colors.surface,
        alignItems: "center",
        justifyContent: "center",
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <MaterialCommunityIcons name={icon} size={16} color={colors.textSecondary} />
    </TouchableOpacity>
  );
}
