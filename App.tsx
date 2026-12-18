import "./global.css";
import React, { useContext } from "react";
import { ActivityIndicator, Platform, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import HomeScreen from "./src/screens/HomeScreen";
import InventoryListScreen from "./src/screens/InventoryListScreen";
import ScannerScreen from "./src/screens/ScannerScreen";
import ReportsScreen from "./src/screens/ReportsScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import ItemDetailScreen from "./src/screens/ItemDetailScreen";
import AddEditItemScreen from "./src/screens/AddEditItemScreen";
import ActivityScreen from "./src/screens/ActivityScreen";
import AlertsScreen from "./src/screens/AlertsScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import LegalScreen from "./src/screens/LegalScreen";
import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";
import ForgotPasswordScreen from "./src/screens/ForgotPasswordScreen";

import { AuthProvider, AuthContext } from "./src/contexts/AuthContext";
import { InventoryProvider } from "./src/contexts/InventoryContext";
import { SettingsProvider, useSettings } from "./src/contexts/SettingsContext";
import { colors } from "./src/theme";

// Modern browsers show this SVG icon; the PNG favicon from app.json is the fallback.
if (Platform.OS === "web" && typeof document !== "undefined") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#4F46E5"/><g fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M32 14 L48 22 L48 42 L32 50 L16 42 L16 22 Z"/><path d="M16 22 L32 30 L48 22"/><path d="M32 30 L32 50"/></g></svg>`;
  const link = document.createElement("link");
  link.rel = "icon";
  link.type = "image/svg+xml";
  link.href = "data:image/svg+xml," + encodeURIComponent(svg);
  document.head.appendChild(link);
}

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="Legal" component={LegalScreen} />
    </Stack.Navigator>
  );
}

const TAB_ICONS: Record<string, { focused: string; idle: string }> = {
  Dashboard: { focused: "view-dashboard", idle: "view-dashboard-outline" },
  Inventory: { focused: "cube", idle: "cube-outline" },
  Scanner: { focused: "barcode-scan", idle: "barcode-scan" },
  Reports: { focused: "chart-donut", idle: "chart-donut" },
  Settings: { focused: "cog", idle: "cog-outline" },
};

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.faint,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600", marginBottom: 4 },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 64, paddingTop: 6 },
        tabBarIcon: ({ color, focused, size }) => {
          const icons = TAB_ICONS[route.name];
          const name = focused ? icons.focused : icons.idle;
          return <MaterialCommunityIcons name={name as any} size={route.name === "Scanner" ? size + 4 : size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="Dashboard" component={HomeScreen} />
      <Tabs.Screen name="Inventory" component={InventoryListScreen} />
      <Tabs.Screen name="Scanner" component={ScannerScreen} options={{ tabBarLabel: "Scan" }} />
      <Tabs.Screen name="Reports" component={ReportsScreen} />
      <Tabs.Screen name="Settings" component={SettingsScreen} />
    </Tabs.Navigator>
  );
}

function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={MainTabs} />
      <Stack.Screen name="ItemDetail" component={ItemDetailScreen} />
      <Stack.Screen name="AddEditItem" component={AddEditItemScreen} options={{ presentation: "modal" }} />
      <Stack.Screen name="Activity" component={ActivityScreen} />
      <Stack.Screen name="Alerts" component={AlertsScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Legal" component={LegalScreen} />
    </Stack.Navigator>
  );
}

function Root() {
  const { user, initializing } = useContext(AuthContext);

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? <Stack.Screen name="App" component={AppStack} /> : <Stack.Screen name="Auth" component={AuthStack} />}
    </Stack.Navigator>
  );
}

/** Navigation container keyed by theme so React Navigation and screens repaint on switch. */
function ThemedApp() {
  const { resolvedMode } = useSettings();
  const navTheme = resolvedMode === "dark" ? DarkTheme : DefaultTheme;
  return (
    <NavigationContainer
      key={resolvedMode}
      documentTitle={{
        formatter: (options, route) => {
          const page = options?.title ?? route?.name;
          return page && page !== "Inventori" ? `${page} | Inventori` : "Inventori";
        },
      }}
      theme={{
        ...navTheme,
        colors: { ...navTheme.colors, background: colors.background, card: colors.surface, border: colors.border, primary: colors.primary, text: colors.text },
      }}
    >
      <StatusBar style={resolvedMode === "dark" ? "light" : "dark"} />
      <Root />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <InventoryProvider>
          <ThemedApp />
        </InventoryProvider>
      </AuthProvider>
    </SettingsProvider>
  );
}
