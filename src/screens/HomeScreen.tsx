import React, { useContext } from "react";
import { View, Text, Button } from "react-native";
import { AuthContext } from "../contexts/AuthContext";

export default function HomeScreen({ navigation }: any) {
  const { user, logout } = useContext(AuthContext);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 22, marginBottom: 20 }}>📦 Inventori</Text>
      {user ? (
        <>
          <Button
            title="Scan Item"
            onPress={() => navigation.navigate("Scanner")}
          />
          <Button
            title="Inventory List"
            onPress={() => navigation.navigate("InventoryList")}
          />
          <Button
            title="Add Item"
            onPress={() => navigation.navigate("AddEditItem")}
          />
          <Button title="Logout" onPress={logout} />
        </>
      ) : (
        <Button title="Login" onPress={() => navigation.navigate("Login")} />
      )}
    </View>
  );
}
