"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CarFront,
  Compass,
  Target,
  AlertCircle,
  RotateCcw,
  Heart,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { SearchForm } from "@/components/SearchForm";
import { InterpretedSummary } from "@/components/InterpretedSummary";
import { CarCard } from "@/components/CarCard";
import { RefineBar } from "@/components/RefineBar";
import { SavedDrawer, type DrawerTab } from "@/components/SavedDrawer";
import {
  AppraisalAffiliateBanner,
  RelatedServicesSection,
} from "@/components/AffiliateBanner";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/affiliates";
import { buildCarSensorSearchUrl } from "@/lib/carsensorUrl";
import {
  addSearchHistoryItem,
  DAILY_SEARCH_LIMIT,
  incrementDailyUsageCount,
  loadDailyUsageCount,
  loadFavorites,
  loadSavedPrefecture,
  loadSearchHistory,
  makeFavoriteKey,
  saveFavorites,
  savePrefecture,
  saveSearchHistory,
  setDailyUsageExhausted,
  toggleFavoriteItem,
} from "@/lib/storage";
import type {
  CarSuggestion,
  FavoriteCar,
  HistoryItem,
  RecommendResponse,
  SearchHistoryEntry,
  ShiftedCarSuggestion,
} from "@/types/recommend";

function LoadingSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-32 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="h-4 w-44 rounded bg-slate-200" />
        <div className="mt-4 flex gap-2">
          <div className="h-6 w-24 rounded-full bg-slate-200" />
          <div className="h-6 w-28 rounded-full bg-slate-200" />
          <div className="h-6 w-20 rounded-full bg-slate-200" />
        </div>
        <div className="mt-4 h-4 w-3/4 rounded bg-slate-100" />
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-80 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="mt-3 h-7 w-40 rounded bg-slate-200" />
            <div className="mt-4 h-20 rounded-xl bg-slate-100" />
            <div className="mt-4 space-y-2">
              <div className="h-3 w-full rounded bg-slate-100" />
              <div className="h-3 w-5/6 rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 選択中の都道府県コードに合わせて表示用レスポンスのカーセンサーURLを即時再計算する
 */
function applyPrefectureToResult(
  res: RecommendResponse,
  prefectureCode: string
): RecommendResponse {
  const pref = prefectureCode || null;
  return {
    ...res,
    prefectureCode: pref,
    exactMatches: res.exactMatches.map((car) => ({
      ...car,
      carsensorUrl: buildCarSensorSearchUrl({
        maker: car.maker,
        keyword: car.searchKeyword,
        priceMinMan: car.searchPriceMinMan ?? null,
        priceMaxMan: car.searchPriceMaxMan ?? res.interpreted.budgetMan ?? null,
        prefectureCode: pref,
      }),
    })),
    shiftedSuggestions: res.shiftedSuggestions.map((car) => ({
      ...car,
      carsensorUrl: buildCarSensorSearchUrl({
        maker: car.maker,
        keyword: car.searchKeyword,
        priceMinMan: car.searchPriceMinMan ?? null,
        priceMaxMan: car.searchPriceMaxMan ?? null,
        prefectureCode: pref,
      }),
    })),
    overallSearchUrl: buildCarSensorSearchUrl({
      maker: res.interpreted.maker,
      keyword: null,
      priceMaxMan: res.interpreted.budgetMan
        ? Math.round(res.interpreted.budgetMan * 1.15)
        : null,
      prefectureCode: pref,
    }),
  };
}

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [prefectureCode, setPrefectureCode] = useState("");
  const [result, setResult] = useState<RecommendResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 永続化ステート
  const [favorites, setFavorites] = useState<FavoriteCar[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryEntry[]>([]);
  const [drawerTab, setDrawerTab] = useState<DrawerTab | null>(null);
  const [dailyUsed, setDailyUsed] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const resultsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setFavorites(loadFavorites());
    setSearchHistory(loadSearchHistory());
    setPrefectureCode(loadSavedPrefecture());
    setDailyUsed(loadDailyUsageCount());
  }, []);

  const remainingCount = Math.max(0, DAILY_SEARCH_LIMIT - dailyUsed);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const scrollToResults = () => {
    window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const favoriteKeys = useMemo(
    () => new Set(favorites.map((f) => f.key)),
    [favorites]
  );

  const displayedResult = useMemo(() => {
    if (!result) return null;
    return applyPrefectureToResult(result, prefectureCode);
  }, [result, prefectureCode]);

  const handlePrefectureChange = (code: string) => {
    setPrefectureCode(code);
    savePrefecture(code);
  };

  const handleToggleFavorite = (car: CarSuggestion | ShiftedCarSuggestion) => {
    setFavorites((prev) => toggleFavoriteItem(prev, car, query || undefined));
  };

  const handleRemoveFavorite = (key: string) => {
    setFavorites((prev) => {
      const next = prev.filter((item) => item.key !== key);
      saveFavorites(next);
      return next;
    });
  };

  const handleRestoreHistory = (entry: SearchHistoryEntry) => {
    setQuery(entry.query);
    if (entry.prefectureCode !== null) {
      setPrefectureCode(entry.prefectureCode);
      savePrefecture(entry.prefectureCode);
    }
    setResult(entry.result);
    setError(null);
    const exactNames = entry.result.exactMatches
      .map((c) => c.modelName)
      .join("、");
    setHistory([
      { role: "user", summary: entry.query },
      {
        role: "assistant",
        summary: `条件解釈: メーカー=${entry.result.interpreted.maker ?? "指定なし"}, 予算=${entry.result.interpreted.budgetMan ?? "指定なし"}万円 / 提案車種: ${exactNames}`,
      },
    ]);
  };

  const handleRemoveHistory = (id: string) => {
    setSearchHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveSearchHistory(next);
      return next;
    });
  };

  const handleClearHistory = () => {
    setSearchHistory([]);
    saveSearchHistory([]);
  };

  const runSearch = async (
    targetQuery: string,
    currentHistory: HistoryItem[],
    historyLabel?: string
  ) => {
    if (remainingCount <= 0) {
      setError(
        `本日のAI検索上限（${DAILY_SEARCH_LIMIT}回）に達しました。明日またお試しください。`
      );
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: targetQuery,
          history: currentHistory,
          prefectureCode: prefectureCode || null,
        }),
      });

      const data = await res.json();
      if (res.status === 429) {
        setDailyUsed(setDailyUsageExhausted());
        throw new Error(
          data.error || `本日のAI検索上限（${DAILY_SEARCH_LIMIT}回）に達しました。`
        );
      }
      if (!res.ok) {
        throw new Error(data.error || "検索に失敗しました。");
      }

      const typedData = data as RecommendResponse;
      setResult(typedData);
      setDailyUsed(incrementDailyUsageCount());

      const exactNames = typedData.exactMatches
        .map((c) => c.modelName)
        .join("、");
      setHistory([
        ...currentHistory,
        { role: "user", summary: targetQuery },
        {
          role: "assistant",
          summary: `条件解釈: メーカー=${typedData.interpreted.maker ?? "指定なし"}, 予算=${typedData.interpreted.budgetMan ?? "指定なし"}万円 / 提案車種: ${exactNames}`,
        },
      ]);

      setSearchHistory((prev) =>
        addSearchHistoryItem(
          prev,
          historyLabel ?? targetQuery,
          prefectureCode || null,
          typedData
        )
      );

      const totalCount =
        typedData.exactMatches.length + typedData.shiftedSuggestions.length;
      showToast(`${totalCount}台のおすすめ候補が見つかりました！`);
      scrollToResults();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "予期しないエラーが発生しました。"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleInitialSearch = (overrideQuery?: string) => {
    const q = (overrideQuery ?? query).trim();
    if (!q) return;
    runSearch(q, []);
  };

  const handleRefine = (additionalQuery: string) => {
    const label = query ? `${query}（+${additionalQuery}）` : additionalQuery;
    runSearch(additionalQuery, history, label);
  };

  const handleReset = () => {
    setQuery("");
    setResult(null);
    setHistory([]);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/60 via-slate-50 to-slate-100/80">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-sm">
              <CarFront className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900">
                {SITE_NAME}
              </h1>
              <p className="hidden text-[11px] text-slate-500 sm:block">
                {SITE_TAGLINE}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerTab("favorites")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <Heart className="h-3.5 w-3.5 text-rose-500" />
              <span className="hidden sm:inline">お気に入り</span>
              {favorites.length > 0 && (
                <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-[11px] font-bold text-rose-600">
                  {favorites.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setDrawerTab("history")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600"
            >
              <Clock className="h-3.5 w-3.5 text-orange-500" />
              <span className="hidden sm:inline">履歴</span>
              {searchHistory.length > 0 && (
                <span className="rounded-full bg-orange-100 px-1.5 py-0.5 text-[11px] font-bold text-orange-600">
                  {searchHistory.length}
                </span>
              )}
            </button>

            {result && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">最初から</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        {/* First-view PR disclosure (ステマ規制・ASP審査対応) */}
        <div className="mx-auto mb-4 max-w-3xl text-right">
          <span className="inline-block rounded bg-slate-200/70 px-2 py-0.5 text-[10px] font-medium text-slate-500">
            PR：本サイトはプロモーション・広告を含みます
          </span>
        </div>

        {/* Hero & Search Form */}
        <section className="mx-auto max-w-3xl">
          {!displayedResult && !isLoading && (
            <div className="mb-8 text-center">
              <span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                AI 車選びコンシェルジュ
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                「こんな感じの車がいい」から
                <br className="hidden sm:inline" />
                運命の一台を見つけよう
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                予算や雰囲気をざっくり伝えるだけ。条件にぴったりの車種に加えて、
                <br className="hidden sm:inline" />
                予算を少し上下にずらした「こんな車種もありかも！」な発見枠も提案します。
              </p>
            </div>
          )}

          <SearchForm
            query={query}
            onChange={setQuery}
            prefectureCode={prefectureCode}
            onPrefectureChange={handlePrefectureChange}
            onSubmit={handleInitialSearch}
            isLoading={isLoading}
            remainingCount={remainingCount}
            dailyLimit={DAILY_SEARCH_LIMIT}
            hasResult={Boolean(displayedResult)}
          />
        </section>

        {/* 検索前（トップページ）にもPR枠を表示（審査・離脱対策） */}
        {!displayedResult && !isLoading && (
          <div className="mx-auto mt-12 max-w-3xl space-y-5">
            <AppraisalAffiliateBanner />
            <RelatedServicesSection />
          </div>
        )}

        {/* Completion Toast (特にスマホで検索完了を一目で伝える) */}
        {toastMessage && (
          <div className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2">
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-xl">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>{toastMessage}</span>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mx-auto mt-6 max-w-3xl rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              <div>
                <p className="font-bold">検索中にエラーが発生しました</p>
                <p className="mt-1 text-xs leading-relaxed text-red-600">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="mt-10">
            <LoadingSkeleton />
          </div>
        )}

        {/* Results */}
        {displayedResult && !isLoading && (
          <div ref={resultsRef} className="mt-8 scroll-mt-20 space-y-10">
            {/* Interpreted Summary */}
            <InterpretedSummary
              interpreted={displayedResult.interpreted}
              overallSearchUrl={displayedResult.overallSearchUrl}
              prefectureCode={prefectureCode || null}
            />

            {/* Section 1: Exact Matches */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <Target className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    条件にぴったりの提案
                  </h2>
                  <p className="text-xs text-slate-500">
                    ご希望のメーカー・予算・雰囲気にストレートに合うおすすめ車種
                  </p>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {displayedResult.exactMatches.map((car) => (
                  <CarCard
                    key={car.id}
                    car={car}
                    prefectureCode={prefectureCode || null}
                    isFavorite={favoriteKeys.has(makeFavoriteKey(car))}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            </section>

            {/* Section 2: Shifted Suggestions */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                  <Compass className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    少しずらした提案（発見枠）
                  </h2>
                  <p className="text-xs text-slate-500">
                    予算を少し上下させることで広がる「こういう車種もありだなぁ」な選択肢
                  </p>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {displayedResult.shiftedSuggestions.map((car) => (
                  <CarCard
                    key={car.id}
                    car={car}
                    prefectureCode={prefectureCode || null}
                    isFavorite={favoriteKeys.has(makeFavoriteKey(car))}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            </section>

            {/* Affiliate: Appraisal Banner (Budget Up Synergy) */}
            <AppraisalAffiliateBanner />

            {/* Refine Bar */}
            <RefineBar
              onRefine={handleRefine}
              isLoading={isLoading}
              remainingCount={remainingCount}
            />

            {/* Affiliate: Related Services (Insurance & Lease) */}
            <RelatedServicesSection />
          </div>
        )}
      </main>

      {/* Saved Drawer (Favorites & History) */}
      <SavedDrawer
        activeTab={drawerTab}
        onChangeTab={setDrawerTab}
        onClose={() => setDrawerTab(null)}
        favorites={favorites}
        onRemoveFavorite={handleRemoveFavorite}
        searchHistory={searchHistory}
        onRestoreHistory={handleRestoreHistory}
        onRemoveHistory={handleRemoveHistory}
        onClearHistory={handleClearHistory}
        currentPrefectureCode={prefectureCode}
      />

      <footer className="mt-16 border-t border-slate-200/70 px-4 py-6 text-center text-xs leading-relaxed text-slate-400">
        <p>
          {SITE_NAME}は生成AIによる車選び支援ツールです（株式会社リクルートおよびカーセンサーの公式サービスではありません）。
        </p>
        <p className="mt-1">
          実際の在庫・価格は遷移先のカーセンサーにてご確認ください。本サイトは一部PR・広告リンクを含む場合があります。
        </p>
        <div className="mt-3">
          <Link
            href="/privacy"
            className="text-slate-500 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-orange-600"
          >
            プライバシーポリシー・免責事項
          </Link>
        </div>
      </footer>
    </div>
  );
}
