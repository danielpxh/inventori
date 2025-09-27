import React, { useState, useContext, useEffect } from "react";
import { View, TextInput, Button } from "react-native";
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
    if (id) {
      updateItem(id, {
        name,
        sku,
        barcode: code,
        quantity: Number(quantity),
        location,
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
    <View style={{ flex: 1, padding: 20 }}>
      <TextInput placeholder="Name" value={name} onChangeText={setName} />
      <TextInput placeholder="SKU" value={sku} onChangeText={setSku} />
      <TextInput placeholder="Barcode" value={code} onChangeText={setCode} />
      <TextInput
        placeholder="Quantity"
        value={quantity}
        onChangeText={setQuantity}
        keyboardType="numeric"
      />
      <TextInput
        placeholder="Location"
        value={location}
        onChangeText={setLocation}
      />
      <Button title="Save" onPress={handleSave} />
    </View>
  );
}
