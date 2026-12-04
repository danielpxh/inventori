// src/screens/HomeScreen.tsx
import React, { useContext } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AuthContext } from "../contexts/AuthContext";
import { InventoryContext } from "../contexts/InventoryContext";
import StatCard from "../components/StatCard";
import { isLowStock, isOutOfStock } from "../types";
import { formatCurrency } from "../utils/format";

export default function HomeScreen({ navigation }: any) {
  const { user, logout } = useContext(AuthContext);
  const { stats, items, loading } = useContext(InventoryContext);

  const lowStockItems = items
    .filter((i) => isLowStock(i) || isOutOfStock(i))
    .slice(0, 5);

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      contentContainerClassName="px-4 pt-4 pb-10"
    >
      {/* Greeting */}
      <View className="mb-4">
        <Text className="text-2xl font-bold text-teal-700">📦 Inventori</Text>
        <Text className="text-gray-600 mt-1">
          {user ? `Welcome, ${user.email}` : "Please log in."}
        </Text>
      </View>

      {/* Stats grid */}
      <View className="flex-row">
        <StatCard
          label="Items"
          value={stats.totalItems}
          icon="package-variant-closed"
          tone="teal"
        />
        <StatCard
          label="Total units"
          value={stats.totalUnits}
          icon="counter"
          tone="slate"
        />
      </View>
      <View className="flex-row">
        <StatCard
          label="Stock value"
          value={formatCurrency(stats.totalValue)}
          icon="cash-multiple"
          tone="teal"
        />
        <StatCard
          label="Low stock"
          value={stats.lowStockCount}
          icon="alert-circle-outline"
          tone="amber"
        />
      </View>
      <View className="flex-row">
        <StatCard
          label="Out of stock"
          value={stats.outOfStockCount}
          icon="close-circle-outline"
          tone="red"
        />
        <StatCard
          label="Inventory cost"
          value={formatCurrency(stats.totalCost)}
          icon="tag-outline"
          tone="slate"
        />
      </View>

      {/* Quick actions */}
      <View className="flex-row mt-4">
        <TouchableOpacity
          className="flex-1 bg-teal-600 py-3 rounded-xl mr-2 flex-row justify-center items-center"
          onPress={() => navigation.navigate("Scanner")}
        >
          <MaterialCommunityIcons name="barcode-scan" size={18} color="#fff" />
          <Text className="text-white font-semibold ml-2">Scan</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 bg-teal-700 py-3 rounded-xl ml-2 flex-row justify-center items-center"
          onPress={() => navigation.navigate("Add/Edit Item", {})}
        >
          <MaterialCommunityIcons name="plus" size={18} color="#fff" />
          <Text className="text-white font-semibold ml-2">Add item</Text>
        </TouchableOpacity>
      </View>

      {/* Low-stock preview */}
      <View className="mt-6">
        <View className="flex-row justify-between items-center mb-2">
          <Text className="text-lg font-bold text-gray-800">
            Needs attention
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate("Inventory List")}
          >
            <Text className="text-teal-600">View all</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <Text className="text-gray-400">Loading…</Text>
        ) : lowStockItems.length === 0 ? (
          <Text className="text-gray-400">Everything is well stocked. 🎉</Text>
        ) : (
          lowStockItems.map((i) => (
            <TouchableOpacity
              key={i.id}
              className="flex-row justify-between items-center bg-white p-3 rounded-lg mb-2 border border-gray-100"
              onPress={() => navigation.navigate("Item Detail", { id: i.id })}
            >
              <Text className="text-gray-800 font-medium">{i.name}</Text>
              <Text
                className={`text-sm font-semibold ${
                  isOutOfStock(i) ? "text-red-600" : "text-amber-600"
                }`}
              >
                {i.quantity} left
              </Text>
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Logout */}
      <TouchableOpacity
        className="bg-gray-800 py-3 rounded-xl mt-8 flex-row justify-center items-center"
        onPress={logout}
      >
        <MaterialCommunityIcons name="logout" size={18} color="#fff" />
        <Text className="text-white font-semibold ml-2">Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
