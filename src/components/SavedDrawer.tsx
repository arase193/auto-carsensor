"use client";

import {
  X,
  Heart,
  Clock,
  ExternalLink,
  Trash2,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import type { FavoriteCar, SearchHistoryEntry } from "@/types/recommend";
import { findPrefectureByCode } from "@/lib/prefectures";
import { buildCarSensorSearchUrl } from "@/lib/carsensorUrl";

export type DrawerTab = "favorites" | "history";

interface SavedDrawerProps {
  activeTab: DrawerTab | null;
  onChangeTab: (tab: DrawerTab) => void;
  onClose: () => void;
  favorites: FavoriteCar[];
  onRemoveFavorite: (key: string) => void;
  searchHistory: SearchHistoryEntry[];
  onRestoreHistory: (entry: SearchHistoryEntry) => void;
  onRemoveHistory: (id: string) => void;
  onClearHistory: () => void;
  currentPrefectureCode: string;
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString("ja-JP", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function SavedDrawer({
  activeTab,
  onChangeTab,
  onClose,
  favorites,
  onRemoveFavorite,
  searchHistory,
  onRestoreHistory,
  onRemoveHistory,
  onClearHistory,
  currentPrefectureCode,
}: SavedDrawerProps) {
  if (!activeTab) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onChangeTab("favorites")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                activeTab === "favorites"
                  ? "bg-rose-50 text-rose-600"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              }`}
            >
              <Heart className="h-3.5 w-3.5" />
              お気に入り ({favorites.length})
            </button>
            <button
              type="button"
              onClick={() => onChangeTab("history")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                activeTab === "history"
                  ? "bg-orange-50 text-orange-600"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              検索履歴 ({searchHistory.length})
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === "favorites" ? (
            favorites.length === 0 ? (
              <div className="py-16 text-center">
                <Heart className="mx-auto h-10 w-10 text-slate-200" />
                <p className="mt-3 text-sm font-bold text-slate-600">
                  お気に入りの車種はまだありません
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  検索結果のカード右上にあるハートを押すとここに保存されます
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {favorites.map((item) => {
                  const url = buildCarSensorSearchUrl({
                    maker: item.car.maker,
                    keyword: item.car.searchKeyword,
                    priceMinMan: item.car.searchPriceMinMan ?? null,
                    priceMaxMan: item.car.searchPriceMaxMan ?? null,
                    prefectureCode: currentPrefectureCode || null,
                  });
                  return (
                    <div
                      key={item.key}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-bold text-slate-600 shadow-sm">
                              {item.car.maker}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {item.car.estimatedPriceMinMan}〜
                              {item.car.estimatedPriceMaxMan}万円
                            </span>
                          </div>
                          <h4 className="mt-1 text-base font-extrabold text-slate-900">
                            {item.car.modelName}
                          </h4>
                          <p className="mt-0.5 text-xs text-orange-600">
                            {item.car.catchphrase}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveFavorite(item.key)}
                          aria-label="削除"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {item.car.reason}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400">
                          保存: {formatDate(item.savedAt)}
                        </span>
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-orange-600"
                        >
                          在庫を見る
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : searchHistory.length === 0 ? (
            <div className="py-16 text-center">
              <Clock className="mx-auto h-10 w-10 text-slate-200" />
              <p className="mt-3 text-sm font-bold text-slate-600">
                検索履歴はまだありません
              </p>
              <p className="mt-1 text-xs text-slate-400">
                AIで検索すると自動的にここに記録され、あとから見返せます
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-xs font-medium text-slate-400 hover:text-rose-500"
                >
                  履歴をすべて削除
                </button>
              </div>
              {searchHistory.map((entry) => {
                const pref = findPrefectureByCode(entry.prefectureCode);
                const modelPreview = entry.result.exactMatches
                  .map((c) => c.modelName)
                  .join(" / ");
                return (
                  <div
                    key={entry.id}
                    className="group rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-orange-300 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onRestoreHistory(entry);
                          onClose();
                        }}
                        className="flex-1 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                          <span>{formatDate(entry.searchedAt)}</span>
                          {pref && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-rose-50 px-1.5 py-0.5 font-medium text-rose-600">
                              <MapPin className="h-2.5 w-2.5" />
                              {pref.name}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm font-bold text-slate-900 group-hover:text-orange-600">
                          {entry.query}
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                          提案: {modelPreview}
                        </p>
                        <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-orange-600">
                          この検索結果を表示
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveHistory(entry.id)}
                        aria-label="履歴を削除"
                        className="rounded-lg p-1.5 text-slate-300 hover:bg-rose-50 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
