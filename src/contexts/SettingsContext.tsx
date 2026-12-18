import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { formatCurrency } from "../utils/format";
import { ThemeMode, applyPalette, ResolvedMode } from "../theme";

export const CURRENCIES = [
  { symbol: "$", label: "US Dollar", code: "USD" },
  { symbol: "RM", label: "Malaysian Ringgit", code: "MYR" },
  { symbol: "€", label: "Euro", code: "EUR" },
  { symbol: "£", label: "British Pound", code: "GBP" },
  { symbol: "¥", label: "Japanese Yen", code: "JPY" },
  { symbol: "₱", label: "Philippine Peso", code: "PHP" },
  { symbol: "₹", label: "Indian Rupee", code: "INR" },
  { symbol: "Rp", label: "Indonesian Rupiah", code: "IDR" },
];

const CURRENCY_KEY = "settings.currencySymbol";
const THEME_KEY = "settings.themeMode";

interface SettingsContextProps {
  currencySymbol: string;
  setCurrencySymbol: (symbol: string) => void;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  resolvedMode: ResolvedMode;
  /** Money formatted with the selected currency. */
  money: (value: number) => string;
}

export const SettingsContext = createContext<SettingsContextProps>({
  currencySymbol: "$",
  setCurrencySymbol: () => {},
  themeMode: "system",
  setThemeMode: () => {},
  resolvedMode: "light",
  money: (v) => formatCurrency(v, "$"),
});

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const system = useColorScheme();
  const [currencySymbol, setSymbol] = useState("$");
  const [themeMode, setMode] = useState<ThemeMode>("system");

  useEffect(() => {
    AsyncStorage.multiGet([CURRENCY_KEY, THEME_KEY]).then(([[, cur], [, theme]]) => {
      if (cur) setSymbol(cur);
      if (theme === "light" || theme === "dark" || theme === "system") setMode(theme);
    });
  }, []);

  const resolvedMode: ResolvedMode = themeMode === "system" ? (system === "dark" ? "dark" : "light") : themeMode;
  // Apply synchronously so the palette is correct before children render.
  applyPalette(resolvedMode);

  const setCurrencySymbol = useCallback((symbol: string) => {
    setSymbol(symbol);
    AsyncStorage.setItem(CURRENCY_KEY, symbol).catch(() => {});
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setMode(mode);
    AsyncStorage.setItem(THEME_KEY, mode).catch(() => {});
  }, []);

  const money = useCallback((value: number) => formatCurrency(value, currencySymbol), [currencySymbol]);

  return (
    <SettingsContext.Provider value={{ currencySymbol, setCurrencySymbol, themeMode, setThemeMode, resolvedMode, money }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
