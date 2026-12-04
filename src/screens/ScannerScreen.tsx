// src/screens/ScannerScreen.tsx
import React from "react";
import { View, Text, Alert, TouchableOpacity } from "react-native";
import BarcodeScanner from "../components/BarcodeScanner";

export default function ScannerScreen({ navigation }: any) {
  const handleScanned = (barcode: string) => {
    Alert.alert("Scanned Code", barcode, [
      {
        text: "OK",
        onPress: () => navigation.navigate("Add/Edit Item", { barcode }),
      },
    ]);
  };

  return (
    <View className="flex-1 bg-black">
      {/* Back Button */}
      <TouchableOpacity
        className="absolute top-12 left-6 z-10 p-2 bg-white rounded-full"
        onPress={() => navigation.goBack()}
      >
        <Text className="text-black font-bold">←</Text>
      </TouchableOpacity>

      {/* Header */}
      <View className="mt-16 items-center">
        <Text className="text-white text-lg">Scan a barcode or QR code</Text>
      </View>

      {/* Scanner */}
      <View className="flex-1 mt-8">
        <BarcodeScanner onScanned={handleScanned} />
      </View>
    </View>
  );
}
