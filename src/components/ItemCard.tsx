import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { InventoryItem } from "../types";

interface Props {
  item: InventoryItem;
  onPress: () => void;
}

export default function ItemCard({ item, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Text style={styles.title}>{item.name}</Text>
      <Text>SKU: {item.sku}</Text>
      <Text>Qty: {item.quantity}</Text>
      <Text>Location: {item.location}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 12,
    marginVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
  },
  title: {
    fontWeight: "bold",
    fontSize: 16,
  },
});
