import React from "react";
import { View, Text } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StockTransaction, StockMovementType } from "../types";
import { Palette, palettes, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { formatDate, formatNumber, timeAgo } from "../utils/format";
import { Divider } from "./ui";

const movementMeta = (colors: Palette): Record<
  StockMovementType,
  { label: string; icon: "arrow-down-bold-circle-outline" | "arrow-up-bold-circle-outline" | "clipboard-check-outline"; fg: string; bg: string }
> => ({
  in: { label: "Stock in", icon: "arrow-down-bold-circle-outline", fg: colors.success, bg: colors.successSoft },
  out: { label: "Stock out", icon: "arrow-up-bold-circle-outline", fg: colors.danger, bg: colors.dangerSoft },
  adjust: { label: "Stock count", icon: "clipboard-check-outline", fg: colors.info, bg: colors.infoSoft },
});

export const movementLabel = (t: StockMovementType) => movementMeta(palettes.light)[t].label;

/** One row in an activity list: movement icon, summary, time and reason. */
export function MovementRow({
  tx,
  showItem,
  last,
  relative,
}: {
  tx: StockTransaction;
  showItem?: boolean;
  last?: boolean;
  relative?: boolean;
}) {
  const { colors, typography } = useTheme();
  const m = movementMeta(colors)[tx.type] ?? movementMeta(colors).adjust;
  const sign = tx.change > 0 ? "+" : "";
  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "center", paddingVertical: spacing.md }}>
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            backgroundColor: m.bg,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <MaterialCommunityIcons name={m.icon} size={20} color={m.fg} />
        </View>
        <View style={{ flex: 1, marginLeft: spacing.md, minWidth: 0 }}>
          <Text style={{ fontWeight: "700", color: colors.text, fontSize: 15 }} numberOfLines={1}>
            {showItem ? tx.itemName || "Item" : m.label}
          </Text>
          <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }} numberOfLines={1}>
            {showItem ? `${m.label} · ` : ""}
            {relative ? timeAgo(tx.createdAt) : formatDate(tx.createdAt)}
            {tx.reason ? ` · ${tx.reason}` : ""}
          </Text>
        </View>
        <View style={{ alignItems: "flex-end", marginLeft: spacing.sm }}>
          <Text style={{ fontWeight: "800", color: tx.change >= 0 ? colors.success : colors.danger, fontSize: 15 }}>
            {sign}
            {formatNumber(tx.change)}
          </Text>
          <Text style={{ color: colors.faint, fontSize: 12 }}>→ {formatNumber(tx.resultingQuantity)}</Text>
        </View>
      </View>
      {!last && <Divider />}
    </View>
  );
}
