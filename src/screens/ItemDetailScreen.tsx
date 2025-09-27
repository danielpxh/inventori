import React, { useContext } from "react";
import { View, Text, Button } from "react-native";
import { InventoryContext } from "../contexts/InventoryContext";

export default function ItemDetailScreen({ route, navigation }: any) {
  const { id } = route.params;
  const { items, deleteItem } = useContext(InventoryContext);

  const item = items.find((i) => i.id === id);
  if (!item) return <Text>Item not found</Text>;

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: "bold" }}>{item.name}</Text>
      <Text>SKU: {item.sku}</Text>
      <Text>Barcode: {item.barcode}</Text>
      <Text>Quantity: {item.quantity}</Text>
      <Text>Location: {item.location}</Text>

      <Button
        title="Edit"
        onPress={() => navigation.navigate("AddEditItem", { id })}
      />
      <Button
        title="Delete"
        onPress={() => {
          deleteItem(id);
          navigation.goBack();
        }}
      />
    </View>
  );
}
