// src/components/ItemCard.tsx
import React from "react";
import { TouchableOpacity, Text, View } from "react-native";
import { InventoryItem } from "../types";

interface Props {
  item: InventoryItem;
  onPress: () => void;
}

export default function ItemCard({ item, onPress }: Props) {
  return (
    <TouchableOpacity
      className="p-4 mb-3 bg-white border border-gray-200 rounded-xl shadow-sm"
      onPress={onPress}
    >
      <Text className="text-lg font-bold text-gray-800">{item.name}</Text>
      <Text className="text-sm text-gray-600 mt-1">SKU: {item.sku}</Text>
      <Text className="text-sm text-gray-600">Qty: {item.quantity}</Text>
      <Text className="text-sm text-gray-600">Location: {item.location}</Text>
    </TouchableOpacity>
  );
}
