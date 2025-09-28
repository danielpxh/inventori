// src/components/BarcodeScanner.tsx
import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Camera, CameraView } from "expo-camera";
import type { BarcodeScanningResult } from "expo-camera";

export default function BarcodeScanner({
  onScanned,
}: {
  onScanned: (data: string) => void;
}) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === "granted");
    })();
  }, []);

  if (hasPermission === null) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text>Requesting camera permission...</Text>
      </View>
    );
  }
  if (hasPermission === false) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text>No access to camera</Text>
      </View>
    );
  }

  const handleBarCodeScanned = ({ data }: BarcodeScanningResult) => {
    setScanning(false);
    onScanned(data);
  };

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        onBarcodeScanned={scanning ? handleBarCodeScanned : undefined}
      />

      {!scanning && (
        <TouchableOpacity
          className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-white p-3 rounded-full"
          onPress={() => setScanning(true)}
        >
          <Text className="text-blue-600 font-semibold">Scan Again</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
