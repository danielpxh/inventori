// Scan tab: point the camera at a barcode to find or create a product.
import React, { useContext, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import BarcodeScanner from "../components/BarcodeScanner";
import StockAdjustModal from "../components/StockAdjustModal";
import { Button, Card, Header, Screen, StatusBadge } from "../components/ui";
import { InventoryContext } from "../contexts/InventoryContext";
import { InventoryItem, StockMovementType, stockStatus } from "../types";
import { radius, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { formatNumber } from "../utils/format";

export default function ScannerScreen({ navigation }: any) {
  const { colors, typography } = useTheme();
  const { items } = useContext(InventoryContext);
  const [code, setCode] = useState<string | null>(null);
  const [adjust, setAdjust] = useState<{ open: boolean; type: StockMovementType }>({ open: false, type: "in" });
  const [history, setHistory] = useState<string[]>([]);

  const handleScanned = (barcode: string) => {
    setCode(barcode);
    setHistory((h) => [barcode, ...h.filter((b) => b !== barcode)].slice(0, 5));
  };

  // Derived from live inventory so stock figures stay current after a movement.
  const match = code ? items.find((i) => i.barcode === code) ?? null : null;

  const rescan = () => setCode(null);

  return (
    <Screen>
      <Header brand title="Scan" subtitle="Barcodes and QR codes" />
      <View style={{ flex: 1, paddingBottom: spacing.lg }}>
        <View style={{ flex: 1 }}>
          <BarcodeScanner active={!code} onScanned={handleScanned} />
        </View>

        {code ? (
          <Card style={{ marginTop: spacing.md }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: radius.md,
                  backgroundColor: match ? colors.successSoft : colors.warningSoft,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <MaterialCommunityIcons
                  name={match ? "check-decagram" : "help-circle-outline"}
                  size={22}
                  color={match ? colors.success : colors.warning}
                />
              </View>
              <View style={{ flex: 1, marginLeft: spacing.md, minWidth: 0 }}>
                <Text style={typography.heading} numberOfLines={1}>
                  {match ? match.name : "Unknown barcode"}
                </Text>
                <Text style={typography.caption} numberOfLines={1}>
                  {match ? `${formatNumber(match.quantity)} ${match.unit || "pcs"} on hand · ${code}` : code}
                </Text>
              </View>
              {match && <StatusBadge status={stockStatus(match)} />}
            </View>

            {match ? (
              <View style={{ flexDirection: "row", marginTop: spacing.md, gap: 8 }}>
                <Button label="Stock in" small icon="arrow-down" variant="soft" style={{ flex: 1 }} onPress={() => setAdjust({ open: true, type: "in" })} />
                <Button label="Stock out" small icon="arrow-up" variant="soft" style={{ flex: 1 }} onPress={() => setAdjust({ open: true, type: "out" })} />
                <Button label="Open" small variant="secondary" style={{ flex: 1 }} onPress={() => navigation.navigate("ItemDetail", { id: match.id })} />
              </View>
            ) : (
              <View style={{ flexDirection: "row", marginTop: spacing.md, gap: 8 }}>
                <Button label="Add product" small icon="plus" style={{ flex: 1 }} onPress={() => navigation.navigate("AddEditItem", { barcode: code })} />
                <Button label="Scan again" small variant="secondary" icon="barcode-scan" style={{ flex: 1 }} onPress={rescan} />
              </View>
            )}
          </Card>
        ) : (
          <Text style={[typography.caption, { textAlign: "center", marginTop: spacing.md }]}>
            {history.length > 0 ? `Last scanned: ${history[0]}` : "Hold the code inside the frame. It scans automatically."}
          </Text>
        )}
      </View>

      {match && (
        <StockAdjustModal
          visible={adjust.open}
          itemId={match.id!}
          itemName={match.name}
          unit={match.unit || "pcs"}
          currentQuantity={match.quantity}
          initialType={adjust.type}
          onClose={() => setAdjust({ ...adjust, open: false })}
        />
      )}
    </Screen>
  );
}
