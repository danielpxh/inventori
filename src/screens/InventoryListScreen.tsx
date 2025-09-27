import React, { useContext } from "react";
import { View, FlatList } from "react-native";
import ItemCard from "../components/ItemCard";
import { InventoryContext } from "../contexts/InventoryContext";

export default function InventoryListScreen({ navigation }: any) {
  const { items } = useContext(InventoryContext);

  return (
    <View style={{ flex: 1, padding: 12 }}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id!}
        renderItem={({ item }) => (
          <ItemCard
            item={item}
            onPress={() => navigation.navigate("ItemDetail", { id: item.id })}
          />
        )}
      />
    </View>
  );
}
