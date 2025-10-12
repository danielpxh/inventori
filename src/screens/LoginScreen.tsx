// src/screens/LoginScreen.tsx
import React, { useState, useContext } from "react";
import { View, TextInput, Text, TouchableOpacity, Alert } from "react-native";
import { AuthContext } from "../contexts/AuthContext";

export default function LoginScreen({ navigation }: any) {
  const { login, error, user } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in both fields.");
      return;
    }
    login(email.trim(), password);
  };

  // Redirect after login
  if (user) {
    navigation.replace("App");
  }

  return (
    <View className="flex-1 bg-white justify-center p-6">
      {/* Main Content Container */}
      <View className="w-full max-w-sm mx-auto">
        {/* Header */}
        <View className="mb-8 items-center">
          <Text className="text-5xl font-bold text-gray-700 pb-2 text-center">
            📦Inventori
          </Text>
          <Text className=" text-lg font-semibold text-gray-700 text-center mb-4">
            Your Own Inventory Management System
          </Text>
          <Text className="text-gray-500 text-center">
            Login to your account
          </Text>
        </View>

        {/* Email Input */}
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          className="border border-gray-300 p-3 rounded-lg mb-4"
        />

        {/* Password Input */}
        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          className="border border-gray-300 p-3 rounded-lg mb-4"
        />

        {/* Error Message */}
        {error && (
          <Text className="text-red-500 mb-4 text-center">{error}</Text>
        )}

        {/* Login Button */}
        <TouchableOpacity
          className="bg-teal-600 py-3 rounded-lg mb-4"
          onPress={handleLogin}
        >
          <Text className="text-white text-center font-semibold">Login</Text>
        </TouchableOpacity>

        {/* Forgot Password & Register Links */}
        <View className="flex-row justify-between mt-4">
          <TouchableOpacity
            onPress={() => navigation.navigate("ForgotPassword")}
          >
            <Text className="text-teal-600 underline text-lg">
              Forgot Password?
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate("Register")}>
            <Text className="text-teal-600 underline text-lg">Register</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
