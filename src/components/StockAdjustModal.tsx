// src/components/StockAdjustModal.tsx
import React, { useState, useContext } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { InventoryContext } from "../contexts/InventoryContext";
import { StockMovementType } from "../types";

interface Props {
  visible: boolean;
  itemId: string;
  itemName: string;
  currentQuantity: number;
  onClose: () => void;
}

export default function StockAdjustModal({
  visible,
  itemId,
  itemName,
  currentQuantity,
  onClose,
}: Props) {
  const { adjustStock } = useContext(InventoryContext);
  const [type, setType] = useState<StockMovementType>("in");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setType("in");
    setAmount("");
    setReason("");
    setBusy(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleApply = async () => {
    const n = Number(amount);
    if (!amount || Number.isNaN(n) || n <= 0) {
      Alert.alert("Error", "Enter a positive quantity.");
      return;
    }
    const change = type === "out" ? -n : n;
    if (type === "out" && currentQuantity - n < 0) {
      Alert.alert("Error", "Not enough stock to remove that amount.");
      return;
    }
    try {
      setBusy(true);
      await adjustStock(itemId, type, change, reason.trim() || undefined);
      handleClose();
    } catch (err: any) {
      setBusy(false);
      Alert.alert("Error", err?.message ?? "Could not update stock.");
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View className="flex-1 justify-end bg-black/40">
        <View className="bg-white rounded-t-3xl p-6">
          <Text className="text-xl font-bold text-gray-800 mb-1">
            Adjust Stock
          </Text>
          <Text className="text-gray-500 mb-4">
            {itemName} · current: {currentQuantity}
          </Text>

          {/* Movement type */}
          <View className="flex-row mb-4">
            {(["in", "out"] as StockMovementType[]).map((t) => {
              const active = type === t;
              return (
                <TouchableOpacity
                  key={t}
                  onPress={() => setType(t)}
                  className={`flex-1 py-3 rounded-lg mr-2 ${
                    active
                      ? t === "in"
                        ? "bg-green-600"
                        : "bg-red-600"
                      : "bg-gray-200"
                  }`}
                >
                  <Text
                    className={`text-center font-semibold ${
                      active ? "text-white" : "text-gray-700"
                    }`}
                  >
                    {t === "in" ? "Stock In (+)" : "Stock Out (−)"}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            placeholder="Quantity"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            className="border border-gray-300 p-3 rounded-lg mb-3"
          />
          <TextInput
            placeholder="Reason (optional, e.g. 'received shipment')"
            value={reason}
            onChangeText={setReason}
            className="border border-gray-300 p-3 rounded-lg mb-4"
          />

          <TouchableOpacity
            disabled={busy}
            className="bg-teal-600 py-3 rounded-lg mb-2"
            onPress={handleApply}
          >
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white text-center font-semibold">
                Apply
              </Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity className="py-3" onPress={handleClose}>
            <Text className="text-gray-500 text-center">Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
