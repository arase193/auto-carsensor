"use client";

import { ExternalLink, Sparkles, ShieldCheck, Wallet } from "lucide-react";
import { getAffiliateOffers, type AffiliateOffer } from "@/lib/affiliates";

function OfferAction({
  offer,
  variant = "primary",
}: {
  offer: AffiliateOffer;
  variant?: "primary" | "secondary";
}) {
  if (offer.url) {
    return (
      <div className="inline-flex items-center">
        <a
          href={offer.url}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            variant === "primary"
              ? "bg-slate-900 text-white shadow-sm hover:bg-slate-800"
              : "border border-slate-300 bg-white text-slate-800 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
          }`}
        >
          <span>{offer.ctaLabel}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
        {offer.trackingPixelUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={offer.trackingPixelUrl}
            width={1}
            height={1}
            alt=""
            className="h-px w-px border-0"
          />
        )}
      </div>
    );
  }

  return (
    <span
      title={`環境変数 ${offer.envVarName} を設定すると本番でも有効になります`}
      className="inline-flex shrink-0 cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-100 px-3.5 py-2 text-[11px] font-semibold text-slate-500"
    >
      PR枠プレビュー（{offer.envVarName} 未設定）
    </span>
  );
}

/**
 * 予算ずらし枠の直下に配置する「愛車査定で予算アップ」導線
 */
export function AppraisalAffiliateBanner() {
  const { appraisal, isPreviewMode } = getAffiliateOffers();
  if (!appraisal.url && !isPreviewMode) return null;

  return (
    <aside className="rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/90 via-orange-50/70 to-white p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
              PR
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              {appraisal.badge}
            </span>
          </div>
          <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
            {appraisal.title}
          </h3>
          <p className="text-xs leading-relaxed text-slate-600">
            {appraisal.description}
          </p>
        </div>

        <OfferAction offer={appraisal} variant="primary" />
      </div>
    </aside>
  );
}

/**
 * 結果ページ下部に配置する「保険・カーリース」関連サービス導線
 */
export function RelatedServicesSection() {
  const { secondary, isPreviewMode } = getAffiliateOffers();
  const visibleOffers = secondary.filter((o) => o.url || isPreviewMode);
  if (visibleOffers.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
          PR
        </span>
        <h2 className="text-sm font-extrabold text-slate-800">
          車選びと一緒にチェックしたいお役立ちサービス
        </h2>
      </div>

      <div
        className={`grid gap-4 ${
          visibleOffers.length === 1 ? "md:grid-cols-1" : "md:grid-cols-2"
        }`}
      >
        {visibleOffers.map((offer) => (
          <div
            key={offer.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600">
                {offer.id === "insurance" ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : (
                  <Wallet className="h-4 w-4" />
                )}
                <span>{offer.badge}</span>
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">
                {offer.title}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                {offer.description}
              </p>
            </div>

            <div>
              <OfferAction offer={offer} variant="secondary" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
