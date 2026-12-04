// src/screens/HomeScreen.tsx
import React, { useContext } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { AuthContext } from "../contexts/AuthContext";
import { useNavigation, DrawerActions } from "@react-navigation/native";

export default function HomeScreen({ navigation }: any) {
  const { user, logout } = useContext(AuthContext);
  const nav = useNavigation();

  return (
    <View className="flex-1 bg-gray-50 px-6 pt-12">
      {/* Drawer Toggle */}
      {/* <TouchableOpacity
        className="absolute top-8 left-6 z-10 p-2 bg-teal-600 rounded-full"
        onPress={() => nav.dispatch(DrawerActions.openDrawer())}
      >
        <Text className="text-white font-bold">☰</Text>
      </TouchableOpacity> */}

      {/* Content */}
      <View className="justify-center items-center">
        <Text className="text-5xl font-bold mb-8 text-teal-600 p-3">
          📦Inventori
        </Text>
        <Text className="text-gray-800 text-lg mb-12">
          {user ? `Welcome, ${user.email}` : "Please log in to continue."}
        </Text>
        {user ? (
          <>
            <TouchableOpacity
              className="bg-teal-400 py-3 px-6 rounded-lg w-full max-w-xs mb-4"
              onPress={() => navigation.navigate("Scanner")}
            >
              <Text className="text-white text-center font-semibold">
                Scan Items
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-teal-600 py-3 px-6 rounded-lg w-full max-w-xs mb-4"
              onPress={() => navigation.navigate("Inventory List")}
            >
              <Text className="text-white text-center font-semibold">
                Inventory List
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-teal-800 py-3 px-6 rounded-lg w-full max-w-xs mb-4"
              onPress={() => navigation.navigate("Add/Edit Item")}
            >
              <Text className="text-white text-center font-semibold">
                Add/Edit Inventory Items
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-teal-950 py-3 px-6 rounded-lg w-full max-w-xs"
              onPress={logout}
            >
              <Text className="text-white text-center font-semibold">
                Logout
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            className="bg-teal-600 py-3 px-6 rounded-lg w-full max-w-xs"
            onPress={() => navigation.navigate("Login")}
          >
            <Text className="text-white text-center font-semibold">Login</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
