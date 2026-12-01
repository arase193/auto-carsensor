"use client";

import { useState } from "react";
import { MessageSquarePlus, Send, Loader2 } from "lucide-react";

const QUICK_REFINES = [
  "MT車がいい",
  "燃費を重視したい",
  "もう少し新しめの年式がいい",
  "黒やガンメタ系のカラーが似合う車",
  "他メーカーも含めて見てみたい",
];

interface RefineBarProps {
  onRefine: (additionalQuery: string) => void;
  isLoading: boolean;
  remainingCount: number;
}

export function RefineBar({
  onRefine,
  isLoading,
  remainingCount,
}: RefineBarProps) {
  const [text, setText] = useState("");
  const isLimitReached = remainingCount <= 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isLoading || isLimitReached) return;
    onRefine(text.trim());
    setText("");
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <MessageSquarePlus className="h-4 w-4 text-orange-500" />
          <span>条件を追加してさらに絞り込む</span>
        </div>
        <span className="text-xs text-slate-400">
          {isLimitReached
            ? "本日の検索回数上限に達しました"
            : `※再提案も1回カウント（残り${remainingCount}回）`}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={isLoading || isLimitReached}
          placeholder={
            isLimitReached
              ? "本日の検索上限に達しました。明日またお試しください。"
              : "例：MT車がいい、もう少し燃費重視で、軽自動車以外も見てみたい..."
          }
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-100 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isLoading || isLimitReached || text.trim().length < 2}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span>再提案する</span>
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {QUICK_REFINES.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={isLoading || isLimitReached}
            onClick={() => onRefine(chip)}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600 transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 disabled:opacity-50"
          >
            + {chip}
          </button>
        ))}
      </div>
    </section>
  );
}
