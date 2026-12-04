// src/screens/AddEditItemScreen.tsx
import React, { useState, useContext, useEffect } from "react";
import { View, TextInput, Text, TouchableOpacity, Alert } from "react-native";
import { InventoryContext } from "../contexts/InventoryContext";

export default function AddEditItemScreen({ route, navigation }: any) {
  const { id, barcode } = route.params || {};
  const { items, addItem, updateItem } = useContext(InventoryContext);

  const existingItem = items.find((i) => i.id === id);

  const [name, setName] = useState(existingItem?.name || "");
  const [sku, setSku] = useState(existingItem?.sku || "");
  const [code, setCode] = useState(existingItem?.barcode || barcode || "");
  const [quantity, setQuantity] = useState(
    String(existingItem?.quantity || "0")
  );
  const [location, setLocation] = useState(existingItem?.location || "");

  const handleSave = () => {
    if (!name || !sku || !code || !quantity || !location) {
      Alert.alert("Error", "Please fill all fields.");
      return;
    }

    if (isNaN(Number(quantity))) {
      Alert.alert("Error", "Quantity must be a number.");
      return;
    }

    if (id) {
      updateItem(id, {
        name,
        sku,
        barcode: code,
        quantity: Number(quantity),
        location,
        lastUpdated: new Date().toISOString(),
      });
    } else {
      addItem({
        name,
        sku,
        barcode: code,
        quantity: Number(quantity),
        location,
        lastUpdated: new Date().toISOString(),
      });
    }
    navigation.goBack();
  };

  return (
    <View className="flex-1 bg-white px-6 pt-12">
      {/* Header */}
      <View className="mb-6">
        <Text className="text-2xl font-bold text-gray-800">
          {id ? "Edit Item" : "Add New Item"}
        </Text>
      </View>

      {/* Form */}
      <View className="flex-1">
        <TextInput
          placeholder="Name"
          value={name}
          onChangeText={setName}
          className="border border-gray-300 p-3 rounded-lg mb-4"
        />

        <TextInput
          placeholder="SKU"
          value={sku}
          onChangeText={setSku}
          className="border border-gray-300 p-3 rounded-lg mb-4"
        />

        <TextInput
          placeholder="Barcode"
          value={code}
          onChangeText={setCode}
          className="border border-gray-300 p-3 rounded-lg mb-4"
        />

        <TextInput
          placeholder="Quantity"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="numeric"
          className="border border-gray-300 p-3 rounded-lg mb-4"
        />

        <TextInput
          placeholder="Location"
          value={location}
          onChangeText={setLocation}
          className="border border-gray-300 p-3 rounded-lg mb-4"
        />

        {/* Save Button */}
        <TouchableOpacity
          className="bg-blue-600 py-3 rounded-lg mt-auto"
          onPress={handleSave}
        >
          <Text className="text-white text-center font-semibold">Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
