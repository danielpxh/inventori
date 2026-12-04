// src/components/SearchSortBar.tsx
import React from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  ScrollView,
} from "react-native";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { useContext } from "react";
import { InventoryContext } from "../contexts/InventoryContext";
import { SortKey } from "../types";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "quantity", label: "Qty" },
  { key: "value", label: "Value" },
  { key: "updated", label: "Updated" },
];

export default function SearchSortBar() {
  const {
    search,
    setSearch,
    sortKey,
    setSortKey,
    sortDirection,
    setSortDirection,
    categories,
    categoryFilter,
    setCategoryFilter,
    lowStockOnly,
    setLowStockOnly,
  } = useContext(InventoryContext);

  return (
    <View className="mb-3">
      {/* Search box */}
      <View className="flex-row items-center bg-white border border-gray-300 rounded-lg px-3 mb-2">
        <Ionicons name="search" size={18} color="#6B7280" />
        <TextInput
          placeholder="Search name, SKU, barcode, location…"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          className="flex-1 p-2.5"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Ionicons name="close-circle" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        )}
      </View>

      {/* Sort row */}
      <View className="flex-row items-center mb-2">
        <Text className="text-xs text-gray-500 mr-2">Sort:</Text>
        {SORT_OPTIONS.map((opt) => {
          const active = sortKey === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              onPress={() => setSortKey(opt.key)}
              className={`px-3 py-1 rounded-full mr-2 ${
                active ? "bg-teal-600" : "bg-gray-200"
              }`}
            >
              <Text
                className={`text-xs font-medium ${
                  active ? "text-white" : "text-gray-700"
                }`}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity
          onPress={() =>
            setSortDirection(sortDirection === "asc" ? "desc" : "asc")
          }
          className="ml-auto p-1"
        >
          <MaterialCommunityIcons
            name={
              sortDirection === "asc"
                ? "sort-ascending"
                : "sort-descending"
            }
            size={22}
            color="#0D9488"
          />
        </TouchableOpacity>
      </View>

      {/* Filters: low stock + categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="flex-row"
      >
        <TouchableOpacity
          onPress={() => setLowStockOnly(!lowStockOnly)}
          className={`px-3 py-1 rounded-full mr-2 flex-row items-center ${
            lowStockOnly ? "bg-amber-500" : "bg-gray-200"
          }`}
        >
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={14}
            color={lowStockOnly ? "#fff" : "#374151"}
          />
          <Text
            className={`text-xs font-medium ml-1 ${
              lowStockOnly ? "text-white" : "text-gray-700"
            }`}
          >
            Low stock
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setCategoryFilter(null)}
          className={`px-3 py-1 rounded-full mr-2 ${
            categoryFilter === null ? "bg-teal-600" : "bg-gray-200"
          }`}
        >
          <Text
            className={`text-xs font-medium ${
              categoryFilter === null ? "text-white" : "text-gray-700"
            }`}
          >
            All
          </Text>
        </TouchableOpacity>

        {categories.map((cat) => {
          const active = categoryFilter === cat;
          return (
            <TouchableOpacity
              key={cat}
              onPress={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded-full mr-2 ${
                active ? "bg-teal-600" : "bg-gray-200"
              }`}
            >
              <Text
                className={`text-xs font-medium ${
                  active ? "text-white" : "text-gray-700"
                }`}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
