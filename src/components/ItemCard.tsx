// src/components/ItemCard.tsx
import React from "react";
import { TouchableOpacity, Text, View } from "react-native";
import { InventoryItem, isLowStock, isOutOfStock } from "../types";
import { formatCurrency } from "../utils/format";

interface Props {
  item: InventoryItem;
  onPress: () => void;
}

export default function ItemCard({ item, onPress }: Props) {
  const low = isLowStock(item);
  const out = isOutOfStock(item);

  return (
    <TouchableOpacity
      className="p-4 mb-3 bg-white border border-gray-200 rounded-xl shadow-sm"
      onPress={onPress}
    >
      <View className="flex-row justify-between items-start">
        <View className="flex-1 pr-3">
          <Text className="text-lg font-bold text-gray-800">{item.name}</Text>
          {!!item.category && (
            <Text className="text-xs text-teal-700 mt-0.5">
              {item.category}
            </Text>
          )}
          <Text className="text-sm text-gray-600 mt-1">SKU: {item.sku}</Text>
          <Text className="text-sm text-gray-600">
            Location: {item.location || "—"}
          </Text>
        </View>

        <View className="items-end">
          <Text className="text-xl font-bold text-gray-800">
            {item.quantity}
          </Text>
          <Text className="text-xs text-gray-500">units</Text>
          <Text className="text-sm text-gray-700 mt-1">
            {formatCurrency(item.quantity * (item.price || 0))}
          </Text>
        </View>
      </View>

      {(low || out) && (
        <View className="flex-row mt-3">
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
              {out ? "Out of stock" : `Low stock (≤ ${item.minStock})`}
            </Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}
