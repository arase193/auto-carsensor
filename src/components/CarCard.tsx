"use client";

import {
  ExternalLink,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Lightbulb,
  Heart,
} from "lucide-react";
import type { CarSuggestion, ShiftedCarSuggestion } from "@/types/recommend";
import { findPrefectureByCode } from "@/lib/prefectures";

function isShiftedSuggestion(
  car: CarSuggestion | ShiftedCarSuggestion
): car is ShiftedCarSuggestion {
  return "shiftType" in car;
}

interface CarCardProps {
  car: CarSuggestion | ShiftedCarSuggestion;
  prefectureCode?: string | null;
  isFavorite?: boolean;
  onToggleFavorite?: (car: CarSuggestion | ShiftedCarSuggestion) => void;
}

export function CarCard({
  car,
  prefectureCode,
  isFavorite = false,
  onToggleFavorite,
}: CarCardProps) {
  const shifted = isShiftedSuggestion(car);
  const isUp = shifted && car.shiftType === "budget_up";
  const pref = findPrefectureByCode(prefectureCode);

  const conditionParts = [
    car.searchKeyword,
    car.searchPriceMaxMan ? `上限 ${car.searchPriceMaxMan}万円` : null,
    pref ? pref.name : null,
  ].filter(Boolean);

  return (
    <article
      className={`flex h-full flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
        shifted
          ? isUp
            ? "border-amber-200/90 ring-1 ring-amber-100"
            : "border-emerald-200/90 ring-1 ring-emerald-100"
          : "border-slate-200"
      }`}
    >
      <div className="space-y-4">
        {/* Top badges & favorite button */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
              {car.maker}
            </span>
            <span className="rounded-md bg-slate-50 px-2 py-0.5 text-xs text-slate-500">
              {car.bodyType}
            </span>
            {shifted && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  isUp
                    ? "bg-amber-100 text-amber-800"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {isUp ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {car.shiftLabel}
              </span>
            )}
          </div>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(car)}
              aria-label={
                isFavorite ? "お気に入りから削除" : "お気に入りに保存"
              }
              title={isFavorite ? "お気に入りから削除" : "お気に入りに保存"}
              className={`shrink-0 rounded-full p-1.5 transition-colors ${
                isFavorite
                  ? "bg-rose-50 text-rose-500 hover:bg-rose-100"
                  : "text-slate-300 hover:bg-slate-100 hover:text-rose-400"
              }`}
            >
              <Heart
                className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`}
              />
            </button>
          )}
        </div>

        {/* Model & Price */}
        <div>
          <h3 className="text-xl font-extrabold tracking-tight text-slate-900">
            {car.modelName}
          </h3>
          <p className="mt-1 text-xs font-semibold text-orange-600">
            {car.catchphrase}
          </p>
          <div className="mt-2.5 inline-flex items-baseline gap-1 rounded-lg bg-slate-50 px-3 py-1.5">
            <span className="text-xs text-slate-500">想定相場</span>
            <span className="text-base font-extrabold text-slate-900">
              {car.estimatedPriceMinMan}〜{car.estimatedPriceMaxMan}
            </span>
            <span className="text-xs font-medium text-slate-600">万円</span>
          </div>
        </div>

        {/* Shifted reason callout */}
        {shifted && (
          <div
            className={`rounded-xl p-3 text-xs leading-relaxed ${
              isUp
                ? "bg-amber-50/80 text-amber-950"
                : "bg-emerald-50/80 text-emerald-950"
            }`}
          >
            <div className="mb-1 flex items-center gap-1 font-bold">
              <Lightbulb className="h-3.5 w-3.5 shrink-0" />
              <span>少しずらすとこんな発見が！</span>
            </div>
            <p>{car.shiftReason}</p>
          </div>
        )}

        {/* Reason */}
        <p className="text-sm leading-relaxed text-slate-600">{car.reason}</p>

        {/* Points */}
        {car.points.length > 0 && (
          <ul className="space-y-1.5 border-t border-slate-100 pt-3">
            {car.points.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2 text-xs text-slate-600"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-500" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* CTA Button */}
      <div className="mt-5 pt-3">
        <a
          href={car.carsensorUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-orange-600 active:scale-[0.99]"
        >
          <span>カーセンサーで在庫を見る</span>
          <ExternalLink className="h-4 w-4" />
        </a>
        {conditionParts.length > 0 && (
          <p className="mt-1.5 text-center text-[11px] text-slate-400">
            検索条件：{conditionParts.join(" / ")}
          </p>
        )}
      </div>
    </article>
  );
}
