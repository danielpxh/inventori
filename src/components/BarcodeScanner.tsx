import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Linking } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import type { BarcodeScanningResult } from "expo-camera";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Button } from "./ui";
import { radius, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";

/**
 * Camera view with a framing reticle. Calls onScanned once per detected code;
 * the parent decides when to re-arm via `active`.
 */
export default function BarcodeScanner({
  active,
  onScanned,
}: {
  active: boolean;
  onScanned: (data: string) => void;
}) {
  const { colors, typography } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [locked, setLocked] = useState(false);

  // Re-arm whenever the parent asks for another scan.
  useEffect(() => {
    if (active) setLocked(false);
  }, [active]);

  if (!permission) {
    return <View style={{ flex: 1, backgroundColor: colors.black }} />;
  }

  if (!permission.granted) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl, backgroundColor: colors.surface }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" }}>
          <MaterialCommunityIcons name="camera-off-outline" size={30} color={colors.primary} />
        </View>
        <Text style={{ fontSize: 17, fontWeight: "700", color: colors.text, marginTop: spacing.md }}>Camera access needed</Text>
        <Text style={{ color: colors.muted, textAlign: "center", marginTop: 4, marginBottom: spacing.lg }}>
          Allow camera access to scan barcodes and QR codes.
        </Text>
        {permission.canAskAgain ? (
          <Button label="Allow camera" icon="camera-outline" onPress={requestPermission} style={{ alignSelf: "stretch" }} />
        ) : (
          <Button label="Open settings" icon="cog-outline" variant="secondary" onPress={() => Linking.openSettings()} style={{ alignSelf: "stretch" }} />
        )}
      </View>
    );
  }

  const handleBarcode = ({ data }: BarcodeScanningResult) => {
    if (locked || !active) return;
    setLocked(true);
    onScanned(data);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.black, borderRadius: radius.xl, overflow: "hidden" }}>
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        enableTorch={torch}
        onBarcodeScanned={active && !locked ? handleBarcode : undefined}
        barcodeScannerSettings={{ barcodeTypes: ["qr", "ean13", "ean8", "upc_a", "upc_e", "code128", "code39", "itf14"] }}
      />

      {/* Framing reticle */}
      <View pointerEvents="none" style={{ ...absoluteFill, alignItems: "center", justifyContent: "center" }}>
        <View style={{ width: "72%", aspectRatio: 1.4, position: "relative" }}>
          <Corner pos="tl" />
          <Corner pos="tr" />
          <Corner pos="bl" />
          <Corner pos="br" />
        </View>
      </View>

      <View style={{ position: "absolute", bottom: spacing.lg, alignSelf: "center", flexDirection: "row" }}>
        <TouchableOpacity
          onPress={() => setTorch((t) => !t)}
          style={{ flexDirection: "row", alignItems: "center", backgroundColor: "rgba(15,23,42,0.6)", paddingHorizontal: 14, height: 40, borderRadius: radius.pill }}
        >
          <MaterialCommunityIcons name={torch ? "flashlight" : "flashlight-off"} size={18} color={colors.white} />
          <Text style={{ color: colors.white, fontWeight: "600", marginLeft: 6 }}>{torch ? "Light on" : "Light off"}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const absoluteFill = { position: "absolute" as const, top: 0, left: 0, right: 0, bottom: 0 };

function Corner({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  const { colors, typography } = useTheme();
  const size = 28;
  const thickness = 4;
  const top = pos[0] === "t";
  const left = pos[1] === "l";
  return (
    <View
      style={{
        position: "absolute",
        width: size,
        height: size,
        top: top ? 0 : undefined,
        bottom: top ? undefined : 0,
        left: left ? 0 : undefined,
        right: left ? undefined : 0,
        borderColor: colors.primaryRing,
        borderTopWidth: top ? thickness : 0,
        borderBottomWidth: top ? 0 : thickness,
        borderLeftWidth: left ? thickness : 0,
        borderRightWidth: left ? 0 : thickness,
        borderTopLeftRadius: top && left ? 8 : 0,
        borderTopRightRadius: top && !left ? 8 : 0,
        borderBottomLeftRadius: !top && left ? 8 : 0,
        borderBottomRightRadius: !top && !left ? 8 : 0,
      }}
    />
  );
}
