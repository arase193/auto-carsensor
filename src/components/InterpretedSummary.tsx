"use client";

import { ExternalLink, Sparkles, Tag, Wallet, Car, MapPin } from "lucide-react";
import type { InterpretedConditions } from "@/types/recommend";
import { findPrefectureByCode } from "@/lib/prefectures";

interface InterpretedSummaryProps {
  interpreted: InterpretedConditions;
  overallSearchUrl: string;
  prefectureCode?: string | null;
}

export function InterpretedSummary({
  interpreted,
  overallSearchUrl,
  prefectureCode,
}: InterpretedSummaryProps) {
  const pref = findPrefectureByCode(prefectureCode);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Sparkles className="h-4 w-4 text-orange-500" />
            <span>AIが読み取ったご希望条件</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {pref && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                <MapPin className="h-3.5 w-3.5 text-rose-500" />
                地域: {pref.name}
              </span>
            )}
            {interpreted.maker && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                <Car className="h-3.5 w-3.5 text-slate-500" />
                メーカー: {interpreted.maker}
              </span>
            )}
            {interpreted.budgetMan !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                <Wallet className="h-3.5 w-3.5 text-orange-500" />
                予算目安: {interpreted.budgetMan}万円前後
              </span>
            )}
            {interpreted.moodKeywords.map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
              >
                <Tag className="h-3 w-3 text-blue-400" />
                {kw}
              </span>
            ))}
            {interpreted.otherConditions.map((cond) => (
              <span
                key={cond}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700"
              >
                {cond}
              </span>
            ))}
          </div>

          <p className="text-sm leading-relaxed text-slate-600">
            {interpreted.aiComment}
          </p>
        </div>

        <a
          href={overallSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
        >
          この条件全体で検索
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
