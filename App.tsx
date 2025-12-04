import "./global.css";
import React, { useContext } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";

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
      detachInactiveScreens={false} // This prevents drawer screens from unmounting and remounting.
      screenOptions={{
        headerStyle: {
          backgroundColor: "#0D9488", // teal-600
        },
        headerTintColor: "#fff",
        drawerStyle: {
          backgroundColor: "#f8fafc", // slate-50
          width: 260,
        },
        drawerActiveTintColor: "#0D9488",
        drawerInactiveTintColor: "#475569", // slate-600
        drawerLabelStyle: {
          fontSize: 15,
          fontWeight: "600",
        },
      }}
    >
      <Drawer.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: "Dashboard",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="home-outline"
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Drawer.Screen
        name="Scanner"
        component={ScannerScreen}
        options={{
          title: "Scan Items",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="barcode-scan"
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Drawer.Screen
        name="Inventory List"
        component={InventoryListScreen}
        options={{
          title: "Show Inventory List",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="clipboard-list-outline"
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Drawer.Screen
        name="Item Detail"
        component={ItemDetailScreen}
        options={{
          title: "Check Item Details",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="information-outline"
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Drawer.Screen
        name="Add/Edit Item"
        component={AddEditItemScreen}
        options={{
          title: "Add/ Edit Items",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="plus-box-outline"
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Drawer.Navigator>
  );
}

function AppComponents() {
  const { user } = useContext(AuthContext);
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <Stack.Group key="auth">
          <Stack.Screen
            name="Auth"
            component={AuthStack}
            options={{ headerShown: false }}
          />
        </Stack.Group>
      ) : (
        <Stack.Group key="'app">
          <Stack.Screen name="App" component={AppDrawer} />
        </Stack.Group>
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
