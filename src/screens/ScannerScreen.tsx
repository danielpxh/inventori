// src/screens/ScannerScreen.tsx
import React, { useContext } from "react";
import { View, Text, Alert, TouchableOpacity } from "react-native";
import BarcodeScanner from "../components/BarcodeScanner";
import { InventoryContext } from "../contexts/InventoryContext";

export default function ScannerScreen({ navigation }: any) {
  const { items } = useContext(InventoryContext);

  const handleScanned = (barcode: string) => {
    const existing = items.find((i) => i.barcode === barcode);
    if (existing) {
      Alert.alert("Item found", `${existing.name} (qty ${existing.quantity})`, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Open",
          onPress: () =>
            navigation.navigate("Item Detail", { id: existing.id }),
        },
      ]);
    } else {
      Alert.alert("New barcode", barcode, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Add item",
          onPress: () => navigation.navigate("Add/Edit Item", { barcode }),
        },
      ]);
    }
  };

  return (
    <View className="flex-1 bg-black">
      <TouchableOpacity
        className="absolute top-12 left-6 z-10 p-2 bg-white rounded-full"
        onPress={() => navigation.goBack()}
      >
        <Text className="text-black font-bold">←</Text>
      </TouchableOpacity>

      <View className="mt-16 items-center">
        <Text className="text-white text-lg">Scan a barcode or QR code</Text>
      </View>

      <View className="flex-1 mt-8">
        <BarcodeScanner onScanned={handleScanned} />
      </View>
    </View>
  );
}
