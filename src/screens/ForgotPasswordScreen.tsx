// src/screens/ForgotPasswordScreen.tsx
import React, { useState } from "react";
import { View, TextInput, Text, TouchableOpacity, Alert } from "react-native";
import { getAuth, sendPasswordResetEmail } from "firebase/auth";

export default function ForgotPasswordScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleReset = async () => {
    if (!email) {
      Alert.alert("Error", "Please enter your email.");
      return;
    }

    try {
      const auth = getAuth();
      await sendPasswordResetEmail(auth, email);
      setSuccess(true);
      setError("");
      Alert.alert(
        "Check Your Email",
        "A password reset link has been sent to your email.",
        [{ text: "OK", onPress: () => navigation.navigate("Login") }]
      );
    } catch (err: any) {
      console.error("❌ Reset error:", err.code);
      switch (err.code) {
        case "auth/invalid-email":
          setError("Invalid email address.");
          break;
        case "auth/user-not-found":
          setError("No account found with this email.");
          break;
        default:
          setError("Failed to send reset email. Try again later.");
      }
    }
  };

  return (
    <View className="flex-1 bg-white justify-center px-6">
      {/* Header */}
      <View className="items-center mb-8">
        <Text className="text-5xl font-bold text-teal-700">
          <Text className="text-[40px]">🔐</Text>
          Forgot Password
        </Text>
        <Text className="text-gray-500 mt-2">
          Enter your email to reset your password
        </Text>
      </View>

      {/* Form */}
      <TextInput
        placeholder="Enter your email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        className="border border-gray-300 p-3 rounded-lg mb-4"
      />

      {error && <Text className="text-red-500 mb-4 text-center">{error}</Text>}
      {success && (
        <Text className="text-green-500 mb-4 text-center">
          Reset email sent successfully!
        </Text>
      )}

      <TouchableOpacity
        className="bg-teal-600 py-3 rounded-lg mb-8"
        onPress={handleReset}
      >
        <Text className="text-white text-center font-semibold">
          Send Reset Link
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text className="text-teal-600 text-center text-lg underline">
          Back to Login
        </Text>
      </TouchableOpacity>
    </View>
  );
}
