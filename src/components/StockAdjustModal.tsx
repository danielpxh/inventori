// Bottom sheet for recording stock in, stock out, or a physical stock count.
import React, { useContext, useMemo, useState } from "react";
import { Modal, View, Text, TouchableOpacity, Alert, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import { InventoryContext } from "../contexts/InventoryContext";
import { StockMovementType } from "../types";
import { Button, Field, Segmented } from "./ui";
import { radius, shadow, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { formatNumber } from "../utils/format";

interface Props {
  visible: boolean;
  itemId: string;
  itemName: string;
  unit?: string;
  currentQuantity: number;
  initialType?: StockMovementType;
  onClose: () => void;
}

const MODE_OPTIONS: { value: StockMovementType; label: string; icon: any }[] = [
  { value: "in", label: "Stock in", icon: "arrow-down-bold-circle-outline" },
  { value: "out", label: "Stock out", icon: "arrow-up-bold-circle-outline" },
  { value: "adjust", label: "Count", icon: "clipboard-check-outline" },
];

export default function StockAdjustModal({ visible, itemId, itemName, unit = "pcs", currentQuantity, initialType = "in", onClose }: Props) {
  const { colors, typography } = useTheme();
  const { adjustStock, getItemById, canEdit } = useContext(InventoryContext);
  const currentCost = getItemById(itemId)?.cost ?? 0;
  const [type, setType] = useState<StockMovementType>(initialType);
  const [amount, setAmount] = useState("");
  const [unitCost, setUnitCost] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  // Preview of the resulting quantity so people see the effect before saving.
  const preview = useMemo(() => {
    const n = Number(amount);
    if (amount === "" || Number.isNaN(n)) return null;
    if (type === "in") return currentQuantity + n;
    if (type === "out") return currentQuantity - n;
    return n; // count: the entered value is the new total
  }, [amount, type, currentQuantity]);

  const reset = () => {
    setType(initialType);
    setAmount("");
    setUnitCost("");
    setReason("");
    setError(undefined);
    setBusy(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const suggestions = type === "in" ? ["Received shipment", "Return", "Restock"] : type === "out" ? ["Sold", "Damaged", "Used"] : ["Monthly count", "Correction"];

  const handleApply = async () => {
    if (!canEdit) {
      setError("View only: you can't change stock in this workspace.");
      return;
    }
    const n = Number(amount);
    if (amount.trim() === "" || Number.isNaN(n)) {
      setError(type === "adjust" ? "Enter the counted quantity." : "Enter a quantity.");
      return;
    }
    if (type !== "adjust" && n <= 0) {
      setError("Quantity must be greater than zero.");
      return;
    }
    if (type === "adjust" && n < 0) {
      setError("Counted quantity can't be negative.");
      return;
    }
    if (type === "out" && n > currentQuantity) {
      setError(`Only ${currentQuantity} ${unit} on hand.`);
      return;
    }
    const change = type === "in" ? n : type === "out" ? -n : n - currentQuantity;
    if (type === "adjust" && change === 0) {
      setError("Counted value matches the current stock.");
      return;
    }
    // Receipts can record the price paid; blank keeps the current average cost.
    let cost: number | undefined;
    if (type === "in" && unitCost.trim() !== "") {
      cost = Number(unitCost);
      if (Number.isNaN(cost) || cost < 0) {
        setError("Unit cost must be zero or more.");
        return;
      }
    }
    try {
      setBusy(true);
      await adjustStock(itemId, type, change, reason.trim() || undefined, cost);
      handleClose();
    } catch (err: any) {
      setBusy(false);
      Alert.alert("Couldn't update stock", err?.message ?? "Please try again.");
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <Pressable style={{ flex: 1, backgroundColor: "rgba(15,23,42,0.4)", justifyContent: "flex-end" }} onPress={handleClose}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: colors.surface,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: spacing.xl,
              paddingBottom: spacing.xxl,
              ...shadow,
            }}
          >
            <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: "center", marginBottom: spacing.lg }} />
            <Text style={typography.title}>Update stock</Text>
            <Text style={[typography.caption, { marginTop: 2, marginBottom: spacing.lg }]} numberOfLines={1}>
              {itemName} · on hand {formatNumber(currentQuantity)} {unit}
            </Text>

            <Segmented options={MODE_OPTIONS} value={type} onChange={(v) => { setType(v); setError(undefined); }} />

            <View style={{ marginTop: spacing.lg }}>
              <Field
                label={type === "adjust" ? "Counted quantity" : `Quantity (${unit})`}
                placeholder="0"
                value={amount}
                onChangeText={(t) => {
                  setAmount(t.replace(/[^0-9.]/g, ""));
                  setError(undefined);
                }}
                keyboardType="decimal-pad"
                error={error}
                hint={
                  preview !== null && !error
                    ? `New quantity: ${formatNumber(preview)} ${unit}${preview < 0 ? " (not allowed)" : ""}`
                    : undefined
                }
              />
              {type === "in" && (
                <Field
                  label="Unit cost paid, USD (optional)"
                  placeholder={formatNumber(currentCost)}
                  value={unitCost}
                  onChangeText={(t) => setUnitCost(t.replace(/[^0-9.]/g, ""))}
                  keyboardType="decimal-pad"
                  hint="Stock value uses the weighted average of old and new cost. Leave blank to keep the current cost."
                />
              )}
              <Field label="Note (optional)" placeholder="Reason or reference" value={reason} onChangeText={setReason} />
            </View>

            <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: spacing.lg, marginTop: -spacing.xs }}>
              {suggestions.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => setReason(s)}
                  style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, marginRight: 6, marginBottom: 6 }}
                >
                  <Text style={{ fontSize: 12, color: colors.textSecondary, fontWeight: "600" }}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Button label="Save movement" icon="check" onPress={handleApply} loading={busy} />
            <Button label="Cancel" variant="ghost" onPress={handleClose} style={{ marginTop: spacing.sm }} />
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}
