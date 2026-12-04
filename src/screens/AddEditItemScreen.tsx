// src/screens/AddEditItemScreen.tsx
import React, { useState, useContext } from "react";
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { InventoryContext } from "../contexts/InventoryContext";

export default function AddEditItemScreen({ route, navigation }: any) {
  const { id, barcode } = route.params || {};
  const { getItemById, addItem, updateItem } = useContext(InventoryContext);

  const existingItem = id ? getItemById(id) : undefined;

  const [name, setName] = useState(existingItem?.name ?? "");
  const [sku, setSku] = useState(existingItem?.sku ?? "");
  const [code, setCode] = useState(existingItem?.barcode ?? barcode ?? "");
  const [category, setCategory] = useState(existingItem?.category ?? "");
  const [quantity, setQuantity] = useState(
    existingItem ? String(existingItem.quantity) : "0"
  );
  const [minStock, setMinStock] = useState(
    existingItem ? String(existingItem.minStock) : "0"
  );
  const [price, setPrice] = useState(
    existingItem ? String(existingItem.price) : "0"
  );
  const [cost, setCost] = useState(
    existingItem ? String(existingItem.cost) : "0"
  );
  const [location, setLocation] = useState(existingItem?.location ?? "");
  const [notes, setNotes] = useState(existingItem?.notes ?? "");
  const [saving, setSaving] = useState(false);

  const num = (v: string) => (v.trim() === "" ? 0 : Number(v));

  const handleSave = async () => {
    if (!name.trim() || !sku.trim() || !code.trim()) {
      Alert.alert("Error", "Name, SKU and barcode are required.");
      return;
    }
    for (const [label, v] of [
      ["Quantity", quantity],
      ["Min stock", minStock],
      ["Price", price],
      ["Cost", cost],
    ] as const) {
      if (v.trim() !== "" && Number.isNaN(Number(v))) {
        Alert.alert("Error", `${label} must be a number.`);
        return;
      }
    }

    const payload = {
      name: name.trim(),
      sku: sku.trim(),
      barcode: code.trim(),
      category: category.trim(),
      quantity: num(quantity),
      minStock: num(minStock),
      price: num(price),
      cost: num(cost),
      location: location.trim(),
      notes: notes.trim(),
    };

    try {
      setSaving(true);
      if (id) {
        await updateItem(id, payload);
      } else {
        const now = new Date().toISOString();
        await addItem({ ...payload, createdAt: now, lastUpdated: now });
      }
      navigation.goBack();
    } catch (err: any) {
      setSaving(false);
      Alert.alert("Error", err?.message ?? "Could not save the item.");
    }
  };

  const field = (
    label: string,
    value: string,
    setter: (v: string) => void,
    opts: { numeric?: boolean; placeholder?: string; multiline?: boolean } = {}
  ) => (
    <View className="mb-4">
      <Text className="text-xs text-gray-500 mb-1">{label}</Text>
      <TextInput
        placeholder={opts.placeholder ?? label}
        value={value}
        onChangeText={setter}
        keyboardType={opts.numeric ? "numeric" : "default"}
        multiline={opts.multiline}
        className="border border-gray-300 p-3 rounded-lg"
      />
    </View>
  );

  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerClassName="px-6 pt-6 pb-10"
      keyboardShouldPersistTaps="handled"
    >
      <Text className="text-2xl font-bold text-gray-800 mb-6">
        {id ? "Edit Item" : "Add New Item"}
      </Text>

      {field("Name *", name, setName)}
      {field("SKU *", sku, setSku)}
      {field("Barcode *", code, setCode)}
      {field("Category", category, setCategory, {
        placeholder: "e.g. Electronics",
      })}

      <View className="flex-row">
        <View className="flex-1 mr-2">
          {field("Quantity", quantity, setQuantity, { numeric: true })}
        </View>
        <View className="flex-1 ml-2">
          {field("Min stock (low-stock alert)", minStock, setMinStock, {
            numeric: true,
          })}
        </View>
      </View>

      <View className="flex-row">
        <View className="flex-1 mr-2">
          {field("Price", price, setPrice, { numeric: true })}
        </View>
        <View className="flex-1 ml-2">
          {field("Cost", cost, setCost, { numeric: true })}
        </View>
      </View>

      {field("Location", location, setLocation, {
        placeholder: "e.g. Aisle 3, Shelf B",
      })}
      {field("Notes", notes, setNotes, { multiline: true })}

      <TouchableOpacity
        disabled={saving}
        className="bg-teal-600 py-3 rounded-lg mt-2"
        onPress={handleSave}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white text-center font-semibold">Save</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}
