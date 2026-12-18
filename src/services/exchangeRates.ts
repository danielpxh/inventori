import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Exchange rates. All prices are stored in USD (the base currency).
 * Rates map: 1 USD = rates[code] units of that currency.
 *
 * Live rates come from open.er-api.com (free, no key, rates updated daily).
 * The request sends no user data. Attribution is shown in Settings.
 */

export const BASE_CODE = "USD";

/** Used only until live rates are fetched. Approximate, not for accounting. */
export const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  MYR: 4.7,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 150,
  PHP: 58,
  INR: 83,
  IDR: 16000,
};

const LIVE_URL = "https://open.er-api.com/v6/latest/USD";
const LIVE_KEY = "rates.live";
const MANUAL_KEY = "rates.manual";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export interface LiveRates {
  rates: Record<string, number>;
  fetchedAt: number;
}

/** Read cached live rates from storage. */
export const loadLiveRates = async (): Promise<LiveRates | null> => {
  try {
    const raw = await AsyncStorage.getItem(LIVE_KEY);
    return raw ? (JSON.parse(raw) as LiveRates) : null;
  } catch {
    return null;
  }
};

/** Fetch current rates from the online service and cache them. Returns null on failure. */
export const fetchLiveRates = async (): Promise<LiveRates | null> => {
  try {
    const res = await fetch(LIVE_URL);
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: string; rates?: Record<string, number> };
    if (json.result !== "success" || !json.rates) return null;
    const value: LiveRates = { rates: json.rates, fetchedAt: Date.now() };
    await AsyncStorage.setItem(LIVE_KEY, JSON.stringify(value));
    return value;
  } catch {
    return null;
  }
};

/** True when cached rates are missing or older than a day. */
export const isStale = (live: LiveRates | null): boolean =>
  !live || Date.now() - live.fetchedAt > MAX_AGE_MS;

export const loadManualRates = async (): Promise<Record<string, number>> => {
  try {
    const raw = await AsyncStorage.getItem(MANUAL_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
};

export const saveManualRates = async (rates: Record<string, number>): Promise<void> => {
  await AsyncStorage.setItem(MANUAL_KEY, JSON.stringify(rates));
};

/**
 * Effective rate for a currency: manual override first, then live, then fallback.
 * Returns the rate and where it came from.
 */
export const effectiveRate = (
  code: string,
  manual: Record<string, number>,
  live: LiveRates | null
): { rate: number; source: "manual" | "live" | "fallback" } => {
  if (manual[code] && manual[code] > 0) return { rate: manual[code], source: "manual" };
  if (live?.rates[code]) return { rate: live.rates[code], source: "live" };
  return { rate: FALLBACK_RATES[code] ?? 1, source: "fallback" };
};
