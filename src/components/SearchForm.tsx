"use client";

import { Search, Sparkles, Loader2, MapPin } from "lucide-react";
import { PREFECTURES, PREFECTURE_REGIONS } from "@/lib/prefectures";

const SAMPLE_PROMPTS = [
  "スズキの車で、予算は30万円くらい。かっこいい車がいいです！",
  "初心者でも運転しやすくて、維持費が安い50万円以内の軽自動車",
  "キャンプに行けて荷物がいっぱい積める100万円くらいのSUV",
  "休日のドライブが楽しくなる、ちょっとレトロでおしゃれな80万円くらいの車",
];

interface SearchFormProps {
  query: string;
  onChange: (value: string) => void;
  prefectureCode: string;
  onPrefectureChange: (code: string) => void;
  onSubmit: (queryText?: string) => void;
  isLoading: boolean;
}

export function SearchForm({
  query,
  onChange,
  prefectureCode,
  onPrefectureChange,
  onSubmit,
  isLoading,
}: SearchFormProps) {
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;
    onSubmit();
  };

  const handleSampleClick = (sample: string) => {
    onChange(sample);
    onSubmit(sample);
  };

  return (
    <div className="w-full">
      <form
        onSubmit={handleFormSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200/60 transition-all focus-within:border-orange-400 focus-within:ring-4 focus-within:ring-orange-100 sm:p-4"
      >
        <div className="flex flex-col gap-3">
          <textarea
            value={query}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                if (query.trim() && !isLoading) onSubmit();
              }
            }}
            rows={3}
            placeholder="例：スズキの車で、予算は30万円くらい。かっこいい車がいいです！"
            disabled={isLoading}
            className="w-full resize-none rounded-xl bg-slate-50/70 px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none disabled:opacity-60"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            {/* Prefecture Selector */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="prefecture-select"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600"
              >
                <MapPin className="h-3.5 w-3.5 text-orange-500" />
                <span>エリア</span>
              </label>
              <select
                id="prefecture-select"
                value={prefectureCode}
                onChange={(e) => onPrefectureChange(e.target.value)}
                disabled={isLoading}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-orange-300 focus:border-orange-400 focus:bg-white focus:outline-none disabled:opacity-60"
              >
                <option value="">全国（指定なし）</option>
                {PREFECTURE_REGIONS.map((region) => (
                  <optgroup key={region} label={region}>
                    {PREFECTURES.filter((p) => p.region === region).map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-slate-400 sm:inline">
                Ctrl / ⌘ + Enter で検索
              </span>
              <button
                type="submit"
                disabled={isLoading || query.trim().length < 2}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-500/25 transition-all hover:from-orange-600 hover:to-amber-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    AIが車種を選定中...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" />
                    AIで車を探す
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>

      <div className="mt-4">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Sparkles className="h-3.5 w-3.5 text-orange-500" />
          <span>こんな言葉で試せます：</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample}
              type="button"
              disabled={isLoading}
              onClick={() => handleSampleClick(sample)}
              className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-left text-xs text-slate-600 transition-all hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 disabled:opacity-50"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
