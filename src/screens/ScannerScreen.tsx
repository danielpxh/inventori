import React from "react";
import { View, Text, Alert } from "react-native";
import BarcodeScanner from "../components/BarcodeScanner";

export default function ScannerScreen({ navigation }: any) {
  const handleScanned = (barcode: string) => {
    Alert.alert("Scanned Code", barcode, [
      {
        text: "OK",
        onPress: () => navigation.navigate("AddEditItem", { barcode }),
      },
    ]);
  };

  return (
    <View style={{ flex: 1 }}>
      <Text style={{ textAlign: "center", margin: 10, fontSize: 18 }}>
        Scan a barcode or QR code
      </Text>
      <BarcodeScanner onScanned={handleScanned} />
    </View>
  );
}
