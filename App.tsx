import "./global.css";
import React, { useContext } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "./src/screens/HomeScreen";
import ScannerScreen from "./src/screens/ScannerScreen";
import InventoryListScreen from "./src/screens/InventoryListScreen";
import ItemDetailScreen from "./src/screens/ItemDetailScreen";
import AddEditItemScreen from "./src/screens/AddEditItemScreen";
import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";
import ForgotPasswordScreen from "./src/screens/ForgotPasswordScreen";

import { AuthProvider, AuthContext } from "./src/contexts/AuthContext";
import { InventoryProvider } from "./src/contexts/InventoryContext";

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}

function AppDrawer() {
  return (
    <Drawer.Navigator
      screenOptions={{
        headerShown: true,
        drawerStyle: {
          backgroundColor: "#f8fafc",
          width: 240,
        },
        drawerLabelStyle: {
          fontSize: 16,
          fontWeight: "500",
        },
      }}
    >
      <Drawer.Screen name="Home" component={HomeScreen} />
      <Drawer.Screen name="Scanner" component={ScannerScreen} />
      <Drawer.Screen name="InventoryList" component={InventoryListScreen} />
      <Drawer.Screen name="ItemDetail" component={ItemDetailScreen} />
      <Drawer.Screen name="AddEditItem" component={AddEditItemScreen} />
    </Drawer.Navigator>
  );
}

function AppComponents() {
  const { user } = useContext(AuthContext);
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <Stack.Screen name="Auth" component={AuthStack} />
      ) : (
        <Stack.Screen name="App" component={AppDrawer} />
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
