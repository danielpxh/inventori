// src/screens/LoginScreen.tsx
import React, { useState, useContext, useEffect } from "react";
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  // Pressable, // similar to TouchableOpacity but more customizable
  // TouchableWithoutFeedback, // similar to Pressable but more basic
  Alert,
} from "react-native";
import { AuthContext } from "../contexts/AuthContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

export default function LoginScreen({ navigation }: any) {
  const { login, error, user } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in both fields.");
      return;
    }
    await saveCredentials();
    login(email.trim(), password);
  };

  // Redirect after login
  if (user) {
    navigation.replace("App");
  }

  const saveCredentials = async () => {
    if (rememberMe) {
      await AsyncStorage.setItem("email", email);
      await AsyncStorage.setItem("password", password);
    } else {
      await AsyncStorage.removeItem("email");
      await AsyncStorage.removeItem("password");
    }
  };

  useEffect(() => {
    const loadCredentials = async () => {
      const savedEmail = await AsyncStorage.getItem("email");
      const savedPassword = await AsyncStorage.getItem("password");
      if (savedEmail && savedPassword) {
        setEmail(savedEmail);
        setPassword(savedPassword);
        setRememberMe(true);
      }
    };
    loadCredentials();
  }, []);

  return (
    <View className="flex-1 bg-white justify-center p-6">
      {/* Main Content Container */}
      <View className="w-full max-w-sm mx-auto">
        {/* Header */}
        <View className="mb-8 items-center">
          <Text className="text-5xl font-bold text-gray-700 pb-2 text-center">
            📦Inventori
          </Text>
          <Text className=" text-lg font-semibold text-gray-700 text-center mb-1">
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

        <View className="relative mb=4">
          {/* Password Input */}
          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            className="border border-gray-300 p-3 rounded-lg mb-4"
          />

          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            activeOpacity={1}
            className="absolute right-3 top-3"
          >
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={22}
              color="#6B7280" // gray-500
            />
          </TouchableOpacity>
        </View>

        {/* Error Message */}
        {error && (
          <Text className="text-red-500 mb-4 text-center">{error}</Text>
        )}

        {/* Remember Me Checkbox */}
        <View className="flex-row items-center mb-4">
          <TouchableOpacity
            onPress={() => setRememberMe(!rememberMe)}
            className="flex-row items-center mb-4"
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons
              name={rememberMe ? "checkbox-marked" : "checkbox-blank-outline"}
              size={24}
              color="#0D9488" // teal-600
            />
            <Text className="ml-2 text-gray-700">Remember Me</Text>
          </TouchableOpacity>
        </View>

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
