import React, { useState, useContext, useEffect } from "react";
import { View, TextInput, Button, Text } from "react-native";
import { AuthContext } from "../contexts/AuthContext";

export default function LoginScreen({ navigation }: any) {
  const { login, error, user } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    if (!email || !password) {
      console.log("❌ Missing email or password");
      return;
    }
    console.log("✅ Logging in with:", email, password);
    login(email.trim(), password);
  };

  // 👇 Redirect once user is logged in
  useEffect(() => {
    if (user) {
      console.log("🎉 Login success, navigating to HomeScreen");
      navigation.replace("Home"); // make sure you have a "Home" screen in your navigator
    }
  }, [user]);

  return (
    <View style={{ flex: 1, padding: 20, justifyContent: "center" }}>
      <Text style={{ fontSize: 24, marginBottom: 20, textAlign: "center" }}>
        User Login
      </Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 10,
          marginBottom: 15,
          borderRadius: 5,
        }}
      />

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 10,
          marginBottom: 15,
          borderRadius: 5,
        }}
      />

      <Button title="Login" onPress={handleLogin} />

      {error && (
        <Text style={{ color: "red", marginTop: 15, textAlign: "center" }}>
          {error}
        </Text>
      )}
    </View>
  );
}
