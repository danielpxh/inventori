// src/screens/InventoryListScreen.tsx
import React, { useContext } from "react";
import { View, Text, FlatList, Alert } from "react-native";
import ItemCard from "../components/ItemCard";
import { InventoryContext } from "../contexts/InventoryContext";

export default function InventoryListScreen({ navigation }: any) {
  const { items } = useContext(InventoryContext);

  return (
    <View className="flex-1 bg-gray-50 px-4 pt-12">
      {/* Header */}
      <View className="mb-6">
        <Text className="text-2xl font-bold text-blue-700">Inventory List</Text>
      </View>

      {/* List */}
      <View className="flex-1">
        {items.length === 0 ? (
          <View className="flex-1 justify-center items-center">
            <Text className="text-gray-500">No items yet.</Text>
            <Text className="text-gray-500 mt-2">
              Add one via Scan or Add Item.
            </Text>
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id!}
            renderItem={({ item }) => (
              <ItemCard
                item={item}
                onPress={() =>
                  navigation.navigate("Item Detail", { id: item.id })
                }
              />
            )}
            contentContainerClassName="pb-6"
          />
        )}
      </View>
    </View>
  );
}
