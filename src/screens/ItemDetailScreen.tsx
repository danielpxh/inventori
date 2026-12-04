// src/screens/ItemDetailScreen.tsx
import React, { useContext } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { InventoryContext } from "../contexts/InventoryContext";

export default function ItemDetailScreen({ route, navigation }: any) {
  const { id } = route.params;
  const { items, deleteItem } = useContext(InventoryContext);

  const item = items.find((i) => i.id === id);
  if (!item) {
    return (
      <View className="flex-1 justify-center items-center bg-white px-6 pt-12">
        <Text className="text-gray-600">Item not found</Text>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert(
      "Delete Item",
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteItem(id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <View className="flex-1 bg-white px-6 pt-12">
      {/* Back Button */}
      <TouchableOpacity
        className="mb-6 p-2 bg-gray-100 rounded-lg w-20 items-center"
        onPress={() => navigation.goBack()}
      >
        <Text className="text-gray-700 font-medium">← Back</Text>
      </TouchableOpacity>

      {/* Item Info */}
      <View className="flex-1">
        <Text className="text-2xl font-bold mb-2 text-gray-800">
          {item.name}
        </Text>
        <Text className="text-gray-600 mb-1">SKU: {item.sku}</Text>
        <Text className="text-gray-600 mb-1">Barcode: {item.barcode}</Text>
        <Text className="text-gray-600 mb-1">Quantity: {item.quantity}</Text>
        <Text className="text-gray-600 mb-6">Location: {item.location}</Text>

        {/* Buttons */}
        <TouchableOpacity
          className="bg-green-600 py-3 rounded-lg mb-4"
          onPress={() => navigation.navigate("Add/Edit Item", { id })}
        >
          <Text className="text-white text-center font-semibold">Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-red-600 py-3 rounded-lg"
          onPress={handleDelete}
        >
          <Text className="text-white text-center font-semibold">Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
