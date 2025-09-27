import React, { useContext } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "./src/screens/HomeScreen";
import ScannerScreen from "./src/screens/ScannerScreen";
import InventoryListScreen from "./src/screens/InventoryListScreen";
import ItemDetailScreen from "./src/screens/ItemDetailScreen";
import AddEditItemScreen from "./src/screens/AddEditItemScreen";
import LoginScreen from "./src/screens/LoginScreen";

import { AuthProvider, AuthContext } from "./src/contexts/AuthContext";
import { InventoryProvider } from "./src/contexts/InventoryContext";

const Stack = createNativeStackNavigator();

function AppComponents() {
  const { user } = useContext(AuthContext);
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <Stack.Group>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Scanner" component={ScannerScreen} />
          <Stack.Screen name="InventoryList" component={InventoryListScreen} />
          <Stack.Screen name="ItemDetail" component={ItemDetailScreen} />
          <Stack.Screen name="AddEditItem" component={AddEditItemScreen} />
        </Stack.Group>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <InventoryProvider>
        <NavigationContainer>
          <AppComponents />
        </NavigationContainer>
      </InventoryProvider>
    </AuthProvider>
  );
}
