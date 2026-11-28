export interface HistoryItem {
  role: "user" | "assistant";
  summary: string;
}

export interface RecommendRequest {
  query: string;
  history?: HistoryItem[];
  prefectureCode?: string | null;
}

export interface CarSuggestion {
  id: string;
  maker: string;
  modelName: string;
  searchKeyword: string;
  bodyType: string;
  estimatedPriceMinMan: number;
  estimatedPriceMaxMan: number;
  catchphrase: string;
  reason: string;
  points: string[];
  searchPriceMinMan?: number | null;
  searchPriceMaxMan?: number | null;
  carsensorUrl: string;
}

export interface ShiftedCarSuggestion extends CarSuggestion {
  shiftType: "budget_up" | "budget_down";
  shiftLabel: string;
  shiftReason: string;
}

export interface InterpretedConditions {
  maker: string | null;
  budgetMan: number | null;
  moodKeywords: string[];
  otherConditions: string[];
  aiComment: string;
}

export interface RecommendResponse {
  interpreted: InterpretedConditions;
  exactMatches: CarSuggestion[];
  shiftedSuggestions: ShiftedCarSuggestion[];
  overallSearchUrl: string;
  prefectureCode?: string | null;
}

export interface FavoriteCar {
  key: string; // `${maker}::${modelName}`
  car: CarSuggestion | ShiftedCarSuggestion;
  savedAt: string;
  sourceQuery?: string;
}

export interface SearchHistoryEntry {
  id: string;
  query: string;
  prefectureCode: string | null;
  searchedAt: string;
  result: RecommendResponse;
}
