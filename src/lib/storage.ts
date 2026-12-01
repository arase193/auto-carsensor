import type {
  CarSuggestion,
  FavoriteCar,
  RecommendResponse,
  SearchHistoryEntry,
  ShiftedCarSuggestion,
} from "@/types/recommend";

const FAVORITES_KEY = "auto_carsensor_favorites_v1";
const HISTORY_KEY = "auto_carsensor_history_v1";
const PREFECTURE_KEY = "auto_carsensor_prefecture_v1";
const DAILY_USAGE_KEY = "auto_carsensor_daily_usage_v1";

export const DAILY_SEARCH_LIMIT = 3;
const MAX_HISTORY_ITEMS = 20;

export function makeFavoriteKey(
  car: Pick<CarSuggestion, "maker" | "modelName">
): string {
  return `${car.maker}::${car.modelName}`;
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage 容量超過等は無視
  }
}

export function loadFavorites(): FavoriteCar[] {
  return safeReadJson<FavoriteCar[]>(FAVORITES_KEY, []);
}

export function saveFavorites(items: FavoriteCar[]): void {
  safeWriteJson(FAVORITES_KEY, items);
}

export function toggleFavoriteItem(
  current: FavoriteCar[],
  car: CarSuggestion | ShiftedCarSuggestion,
  sourceQuery?: string
): FavoriteCar[] {
  const key = makeFavoriteKey(car);
  const exists = current.some((item) => item.key === key);
  const next = exists
    ? current.filter((item) => item.key !== key)
    : [
        {
          key,
          car,
          savedAt: new Date().toISOString(),
          sourceQuery,
        },
        ...current,
      ];
  saveFavorites(next);
  return next;
}

export function loadSearchHistory(): SearchHistoryEntry[] {
  return safeReadJson<SearchHistoryEntry[]>(HISTORY_KEY, []);
}

export function saveSearchHistory(items: SearchHistoryEntry[]): void {
  safeWriteJson(HISTORY_KEY, items);
}

export function addSearchHistoryItem(
  current: SearchHistoryEntry[],
  query: string,
  prefectureCode: string | null,
  result: RecommendResponse
): SearchHistoryEntry[] {
  const trimmed = query.trim();
  const entry: SearchHistoryEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    query: trimmed,
    prefectureCode,
    searchedAt: new Date().toISOString(),
    result,
  };
  // 同一クエリ＋同一地域の古い履歴は先頭に統合
  const filtered = current.filter(
    (item) =>
      !(item.query === trimmed && item.prefectureCode === prefectureCode)
  );
  const next = [entry, ...filtered].slice(0, MAX_HISTORY_ITEMS);
  saveSearchHistory(next);
  return next;
}

export function loadSavedPrefecture(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(PREFECTURE_KEY) || "";
  } catch {
    return "";
  }
}

export function savePrefecture(code: string): void {
  if (typeof window === "undefined") return;
  try {
    if (code) {
      window.localStorage.setItem(PREFECTURE_KEY, code);
    } else {
      window.localStorage.removeItem(PREFECTURE_KEY);
    }
  } catch {
    // ignore
  }
}

interface DailyUsageRecord {
  date: string; // YYYY-MM-DD (ローカル日付)
  count: number;
}

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function loadDailyUsageCount(): number {
  const record = safeReadJson<DailyUsageRecord | null>(DAILY_USAGE_KEY, null);
  const today = getTodayDateKey();
  if (!record || record.date !== today) {
    return 0;
  }
  return Math.max(0, Math.floor(record.count));
}

export function incrementDailyUsageCount(): number {
  const today = getTodayDateKey();
  const current = loadDailyUsageCount();
  const next = current + 1;
  safeWriteJson(DAILY_USAGE_KEY, { date: today, count: next });
  return next;
}

export function setDailyUsageExhausted(): number {
  const today = getTodayDateKey();
  safeWriteJson(DAILY_USAGE_KEY, { date: today, count: DAILY_SEARCH_LIMIT });
  return DAILY_SEARCH_LIMIT;
}
