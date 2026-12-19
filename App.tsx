import "./global.css";
import React, { useContext, useEffect, useRef, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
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
import StockCountScreen from "./src/screens/StockCountScreen";
import AlertsScreen from "./src/screens/AlertsScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import LegalScreen from "./src/screens/LegalScreen";
import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";
import ForgotPasswordScreen from "./src/screens/ForgotPasswordScreen";

import { AuthProvider, AuthContext } from "./src/contexts/AuthContext";
import { InventoryProvider } from "./src/contexts/InventoryContext";
import { SettingsProvider, useSettings } from "./src/contexts/SettingsContext";
import { useTheme } from "./src/theme/useTheme";
import { LoadingScreen } from "./src/components/LoadingScreen";
import { BrandMark } from "./src/components/ui";
import { useIsWideWeb } from "./src/hooks/useLayout";
import { ErrorBoundary } from "./src/components/ErrorBoundary";
import { startMonitoring } from "./src/services/monitoring";

startMonitoring();

// Modern browsers show this SVG icon; the PNG favicon from app.json is the fallback.
if (Platform.OS === "web" && typeof document !== "undefined") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#4D6B2F"/><g fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M32 14 L48 22 L48 42 L32 50 L16 42 L16 22 Z"/><path d="M16 22 L32 30 L48 22"/><path d="M32 30 L32 50"/></g></svg>`;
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

const SIDEBAR_WIDTH = 220;

/** Left sidebar for wide web screens; phones keep the bottom tab bar. */
function WebSidebar({ state, descriptors, navigation }: any) {
  const { colors, typography } = useTheme();
  const { logout } = useContext(AuthContext);
  return (
    <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: SIDEBAR_WIDTH, flexDirection: "column", backgroundColor: colors.surface, borderRightWidth: 1, borderRightColor: colors.border, paddingVertical: 20, paddingHorizontal: 12 }}>
      <View style={{ paddingHorizontal: 12, marginBottom: 20 }}>
        <BrandMark size="md" />
      </View>
      {state.routes.map((route: any, index: number) => {
        const focused = state.index === index;
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel ?? route.name;
        const icons = TAB_ICONS[route.name];
        const color = focused ? colors.primary : colors.muted;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            onPress={() => {
              const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
            }}
            style={({ hovered }: any) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderRadius: 12,
              marginBottom: 4,
              backgroundColor: focused ? colors.primarySoft : hovered ? colors.surfaceAlt : "transparent",
            })}
          >
            <MaterialCommunityIcons name={(focused ? icons.focused : icons.idle) as any} size={22} color={color} />
            <Text style={{ fontSize: 15, fontWeight: "600", color }}>{label}</Text>
          </Pressable>
        );
      })}

      <View style={{ marginTop: "auto", borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12, gap: 2 }}>
        <Pressable onPress={() => navigation.navigate("Legal", { doc: "privacy" })} style={{ paddingVertical: 8, paddingHorizontal: 12 }}>
          <Text style={{ fontSize: 13, color: colors.muted }}>Privacy Policy</Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate("Legal", { doc: "terms" })} style={{ paddingVertical: 8, paddingHorizontal: 12 }}>
          <Text style={{ fontSize: 13, color: colors.muted }}>Terms of Service</Text>
        </Pressable>
        <Pressable onPress={() => logout()} accessibilityRole="button" style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12 }}>
          <MaterialCommunityIcons name="logout" size={20} color={colors.danger} />
          <Text style={{ fontSize: 14, fontWeight: "600", color: colors.danger }}>Sign out</Text>
        </Pressable>
      </View>
    </View>
  );
}

function MainTabs() {
  const { colors, typography } = useTheme();
  const sidebar = useIsWideWeb();
  const [switching, setSwitching] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Show the Inventori loader briefly each time a tab comes into focus.
  const showLoader = () => {
    setSwitching(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setSwitching(false), 450);
  };
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <View style={{ flex: 1 }}>
    <Tabs.Navigator
      tabBar={sidebar ? (props: any) => <WebSidebar {...props} /> : undefined}
      screenListeners={{ focus: showLoader }}
      screenOptions={({ route }) => ({
        headerShown: false,
        sceneStyle: sidebar ? { paddingLeft: SIDEBAR_WIDTH } : undefined,
        animation: "none",
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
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
    {switching && (
      <View style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, zIndex: 50 }} pointerEvents="none">
        <LoadingScreen message="Opening…" />
      </View>
    )}
    </View>
  );
}

function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={MainTabs} />
      <Stack.Screen name="ItemDetail" component={ItemDetailScreen} />
      <Stack.Screen name="AddEditItem" component={AddEditItemScreen} options={{ presentation: "modal" }} />
      <Stack.Screen name="Activity" component={ActivityScreen} />
      <Stack.Screen name="StockCount" component={StockCountScreen} />
      <Stack.Screen name="Alerts" component={AlertsScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Legal" component={LegalScreen} />
    </Stack.Navigator>
  );
}

function Root() {
  const { user, initializing } = useContext(AuthContext);
  // Hold the loader until the icon font is ready so no screen shows empty icon boxes.
  const [fontsLoaded, fontError] = useFonts(MaterialCommunityIcons.font);
  const fontsReady = fontsLoaded || !!fontError;

  if (initializing || !fontsReady) {
    return <LoadingScreen message="Starting Inventori…" />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? <Stack.Screen name="App" component={AppStack} /> : <Stack.Screen name="Auth" component={AuthStack} />}
    </Stack.Navigator>
  );
}

/** Navigation container keyed by theme so React Navigation and screens repaint on switch. */
function ThemedApp() {
  const { colors, typography } = useTheme();
  const { resolvedMode } = useSettings();
  const navTheme = resolvedMode === "dark" ? DarkTheme : DefaultTheme;
  return (
    <NavigationContainer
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
    <ErrorBoundary>
      <SettingsProvider>
        <AuthProvider>
          <InventoryProvider>
            <ThemedApp />
          </InventoryProvider>
        </AuthProvider>
      </SettingsProvider>
    </ErrorBoundary>
  );
}
