import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { formatCurrency } from "../utils/format";
import { ThemeMode, ResolvedMode } from "../theme";
import {
  BASE_CODE,
  LiveRates,
  effectiveRate,
  fetchLiveRates,
  isStale,
  loadLiveRates,
  loadManualRates,
  saveManualRates,
} from "../services/exchangeRates";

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

const CURRENCY_CODE_KEY = "settings.currencyCode";
const THEME_KEY = "settings.themeMode";
const DEFAULT_DISPLAY = "MYR";

type RateSource = "manual" | "live" | "fallback";

interface SettingsContextProps {
  /** Currency prices are stored in (always USD). */
  baseCode: string;
  /** Currency prices are displayed in. */
  currencyCode: string;
  currencySymbol: string;
  setCurrencyCode: (code: string) => void;
  /** Rate for the display currency: 1 USD = rate units. */
  rate: number;
  rateSource: RateSource;
  /** Latest live rates, or null if not fetched yet. */
  liveRates: LiveRates | null;
  manualRates: Record<string, number>;
  /** Set a manual rate for a currency, or pass null to remove it. */
  setManualRate: (code: string, rate: number | null) => void;
  refreshRates: () => Promise<boolean>;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  resolvedMode: ResolvedMode;
  /** Format a stored USD amount in the display currency. */
  money: (valueUsd: number) => string;
  /** Convert a stored USD amount to the display currency (number only). */
  convert: (valueUsd: number) => number;
}

export const SettingsContext = createContext<SettingsContextProps>({
  baseCode: BASE_CODE,
  currencyCode: DEFAULT_DISPLAY,
  currencySymbol: "RM",
  setCurrencyCode: () => {},
  rate: 1,
  rateSource: "fallback",
  liveRates: null,
  manualRates: {},
  setManualRate: () => {},
  refreshRates: async () => false,
  themeMode: "system",
  setThemeMode: () => {},
  resolvedMode: "light",
  money: (v) => formatCurrency(v, "$"),
  convert: (v) => v,
});

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const system = useColorScheme();
  const [currencyCode, setCode] = useState(DEFAULT_DISPLAY);
  const [themeMode, setMode] = useState<ThemeMode>("system");
  const [liveRates, setLiveRates] = useState<LiveRates | null>(null);
  const [manualRates, setManualRates] = useState<Record<string, number>>({});

  // Load saved preferences and cached rates, then refresh live rates if stale.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [[, code], [, theme]] = await AsyncStorage.multiGet([CURRENCY_CODE_KEY, THEME_KEY]);
      if (cancelled) return;
      if (code) setCode(code);
      if (theme === "light" || theme === "dark" || theme === "system") setMode(theme);
      const [cached, manual] = await Promise.all([loadLiveRates(), loadManualRates()]);
      if (cancelled) return;
      setLiveRates(cached);
      setManualRates(manual);
      if (isStale(cached)) {
        const fresh = await fetchLiveRates();
        if (!cancelled && fresh) setLiveRates(fresh);
      }
    })().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const resolvedMode: ResolvedMode = themeMode === "system" ? (system === "dark" ? "dark" : "light") : themeMode;

  const setCurrencyCode = useCallback((code: string) => {
    setCode(code);
    AsyncStorage.setItem(CURRENCY_CODE_KEY, code).catch(() => {});
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setMode(mode);
    AsyncStorage.setItem(THEME_KEY, mode).catch(() => {});
  }, []);

  const setManualRate = useCallback((code: string, rate: number | null) => {
    setManualRates((prev) => {
      const next = { ...prev };
      if (rate === null || !(rate > 0)) delete next[code];
      else next[code] = rate;
      saveManualRates(next).catch(() => {});
      return next;
    });
  }, []);

  const refreshRates = useCallback(async () => {
    const fresh = await fetchLiveRates();
    if (fresh) setLiveRates(fresh);
    return !!fresh;
  }, []);

  const { rate, source } = useMemo(
    () => effectiveRate(currencyCode, manualRates, liveRates),
    [currencyCode, manualRates, liveRates]
  );
  const symbol = CURRENCIES.find((c) => c.code === currencyCode)?.symbol ?? currencyCode;

  const convert = useCallback((valueUsd: number) => valueUsd * rate, [rate]);
  const money = useCallback((valueUsd: number) => formatCurrency(valueUsd * rate, symbol), [rate, symbol]);

  return (
    <SettingsContext.Provider
      value={{
        baseCode: BASE_CODE,
        currencyCode,
        currencySymbol: symbol,
        setCurrencyCode,
        rate,
        rateSource: source,
        liveRates,
        manualRates,
        setManualRate,
        refreshRates,
        themeMode,
        setThemeMode,
        resolvedMode,
        money,
        convert,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
