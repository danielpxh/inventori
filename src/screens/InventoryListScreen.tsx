// src/screens/InventoryListScreen.tsx
import React, { useContext } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Share,
  Alert,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ItemCard from "../components/ItemCard";
import SearchSortBar from "../components/SearchSortBar";
import { InventoryContext } from "../contexts/InventoryContext";
import { itemsToCsv } from "../utils/format";

export default function InventoryListScreen({ navigation }: any) {
  const { items, visibleItems, loading, error } = useContext(InventoryContext);

  const handleExport = async () => {
    if (items.length === 0) {
      Alert.alert("Nothing to export", "Add some items first.");
      return;
    }
    const csv = itemsToCsv(items);
    try {
      await Share.share({
        title: "inventory.csv",
        message: csv,
      });
    } catch {
      Alert.alert("Export failed", "Could not share the CSV.");
    }
  };

  return (
    <View className="flex-1 bg-gray-50 px-4 pt-4">
      {/* Header */}
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-2xl font-bold text-teal-700">Inventory</Text>
        <View className="flex-row">
          <TouchableOpacity
            onPress={handleExport}
            className="p-2 mr-2 bg-gray-200 rounded-lg"
          >
            <MaterialCommunityIcons
              name="file-export-outline"
              size={20}
              color="#374151"
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate("Add/Edit Item", {})}
            className="p-2 bg-teal-600 rounded-lg"
          >
            <MaterialCommunityIcons name="plus" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <SearchSortBar />

      {error && (
        <View className="bg-red-50 p-3 rounded-lg mb-3">
          <Text className="text-red-700 text-sm">{error}</Text>
        </View>
      )}

      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#0D9488" />
        </View>
      ) : visibleItems.length === 0 ? (
        <View className="flex-1 justify-center items-center">
          <MaterialCommunityIcons
            name="package-variant"
            size={48}
            color="#9CA3AF"
          />
          <Text className="text-gray-500 mt-3">
            {items.length === 0 ? "No items yet." : "No items match your filters."}
          </Text>
          {items.length === 0 && (
            <Text className="text-gray-500 mt-1">
              Add one via Scan or the + button.
            </Text>
          )}
        </View>
      ) : (
        <FlatList
          data={visibleItems}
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
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
