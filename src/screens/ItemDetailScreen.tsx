// src/screens/ItemDetailScreen.tsx
import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { InventoryContext } from "../contexts/InventoryContext";
import StockAdjustModal from "../components/StockAdjustModal";
import { StockTransaction, isLowStock, isOutOfStock } from "../types";
import { formatCurrency, formatDate } from "../utils/format";

export default function ItemDetailScreen({ route, navigation }: any) {
  const { id } = route.params;
  const { getItemById, deleteItem, subscribeHistory } =
    useContext(InventoryContext);
  const [history, setHistory] = useState<StockTransaction[]>([]);
  const [showAdjust, setShowAdjust] = useState(false);

  const item = getItemById(id);

  useEffect(() => {
    if (!id) return;
    const unsub = subscribeHistory(id, setHistory);
    return () => unsub();
  }, [id]);

  if (!item) {
    return (
      <View className="flex-1 justify-center items-center bg-white px-6">
        <Text className="text-gray-600">Item not found.</Text>
        <TouchableOpacity
          className="mt-4 px-4 py-2 bg-gray-100 rounded-lg"
          onPress={() => navigation.goBack()}
        >
          <Text className="text-gray-700">← Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert("Delete Item", `Delete "${item.name}"? This cannot be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteItem(id);
            navigation.goBack();
          } catch (err: any) {
            Alert.alert("Error", err?.message ?? "Could not delete.");
          }
        },
      },
    ]);
  };

  const low = isLowStock(item);
  const out = isOutOfStock(item);

  const Row = ({ label, value }: { label: string; value: string }) => (
    <View className="flex-row justify-between py-2 border-b border-gray-100">
      <Text className="text-gray-500">{label}</Text>
      <Text className="text-gray-800 font-medium">{value}</Text>
    </View>
  );

  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerClassName="px-6 pt-4 pb-10"
    >
      {/* Header */}
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-2xl font-bold text-gray-800 flex-1 pr-2">
          {item.name}
        </Text>
        {(low || out) && (
          <View
            className={`px-2 py-1 rounded-full ${
              out ? "bg-red-100" : "bg-amber-100"
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                out ? "text-red-700" : "text-amber-700"
              }`}
            >
              {out ? "Out of stock" : "Low stock"}
            </Text>
          </View>
        )}
      </View>

      {/* Quantity highlight */}
      <View className="bg-teal-50 rounded-2xl p-4 mb-4 flex-row justify-between items-center">
        <View>
          <Text className="text-xs text-teal-700">On hand</Text>
          <Text className="text-3xl font-bold text-teal-800">
            {item.quantity}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setShowAdjust(true)}
          className="bg-teal-600 px-4 py-3 rounded-xl flex-row items-center"
        >
          <MaterialCommunityIcons name="swap-vertical" size={18} color="#fff" />
          <Text className="text-white font-semibold ml-1">Adjust stock</Text>
        </TouchableOpacity>
      </View>

      {/* Details */}
      <View className="mb-6">
        <Row label="SKU" value={item.sku} />
        <Row label="Barcode" value={item.barcode} />
        <Row label="Category" value={item.category || "—"} />
        <Row label="Location" value={item.location || "—"} />
        <Row label="Min stock" value={String(item.minStock)} />
        <Row label="Price" value={formatCurrency(item.price)} />
        <Row label="Cost" value={formatCurrency(item.cost)} />
        <Row
          label="Stock value"
          value={formatCurrency(item.quantity * (item.price || 0))}
        />
        <Row label="Updated" value={formatDate(item.lastUpdated)} />
        {!!item.notes && <Row label="Notes" value={item.notes} />}
      </View>

      {/* History */}
      <Text className="text-lg font-bold text-gray-800 mb-2">
        Stock history
      </Text>
      {history.length === 0 ? (
        <Text className="text-gray-400 mb-6">No movements recorded yet.</Text>
      ) : (
        <View className="mb-6">
          {history.map((tx) => (
            <View
              key={tx.id}
              className="flex-row justify-between items-center py-2 border-b border-gray-100"
            >
              <View className="flex-row items-center">
                <MaterialCommunityIcons
                  name={tx.change >= 0 ? "arrow-down-bold" : "arrow-up-bold"}
                  size={18}
                  color={tx.change >= 0 ? "#059669" : "#DC2626"}
                />
                <View className="ml-2">
                  <Text className="text-gray-800 font-medium">
                    {tx.change >= 0 ? "+" : ""}
                    {tx.change} → {tx.resultingQuantity}
                  </Text>
                  <Text className="text-xs text-gray-400">
                    {formatDate(tx.createdAt)}
                    {tx.reason ? ` · ${tx.reason}` : ""}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Actions */}
      <TouchableOpacity
        className="bg-teal-700 py-3 rounded-lg mb-3"
        onPress={() => navigation.navigate("Add/Edit Item", { id })}
      >
        <Text className="text-white text-center font-semibold">Edit item</Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="bg-red-600 py-3 rounded-lg"
        onPress={handleDelete}
      >
        <Text className="text-white text-center font-semibold">Delete</Text>
      </TouchableOpacity>

      <StockAdjustModal
        visible={showAdjust}
        itemId={id}
        itemName={item.name}
        currentQuantity={item.quantity}
        onClose={() => setShowAdjust(false)}
      />
    </ScrollView>
  );
}
