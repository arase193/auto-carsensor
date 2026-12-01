"use client";

import {
  ExternalLink,
  Sparkles,
  ShieldCheck,
  Wallet,
  Check,
} from "lucide-react";
import { getAffiliateOffers, type AffiliateOffer } from "@/lib/affiliates";

function OfferAction({
  offer,
  theme = "slate",
  includePixel = true,
}: {
  offer: AffiliateOffer;
  theme?: "slate" | "blue" | "emerald";
  includePixel?: boolean;
}) {
  const buttonStyle =
    theme === "blue"
      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25 hover:from-blue-700 hover:to-indigo-700"
      : theme === "emerald"
        ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/25 hover:from-emerald-700 hover:to-teal-700"
        : "bg-slate-900 text-white shadow-md shadow-slate-900/20 hover:bg-slate-800";

  if (offer.url) {
    return (
      <div className="inline-flex items-center">
        <a
          href={offer.url}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          className={`inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all active:scale-[0.98] sm:w-auto ${buttonStyle}`}
        >
          <span>{offer.ctaLabel}</span>
          <ExternalLink className="h-4 w-4 shrink-0" />
        </a>
        {includePixel && offer.trackingPixelUrl && (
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
      className="inline-flex shrink-0 cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white/80 px-3.5 py-2 text-[11px] font-semibold text-slate-500"
    >
      PR枠プレビュー（{offer.envVarName} 未設定）
    </span>
  );
}

function OfferBannerImage({ offer }: { offer: AffiliateOffer }) {
  if (!offer.url || !offer.bannerImageUrl) return null;

  return (
    <div className="flex shrink-0 flex-col items-center">
      <a
        href={offer.url}
        target="_blank"
        rel="noopener noreferrer nofollow sponsored"
        className="block overflow-hidden rounded-xl shadow-md ring-1 ring-slate-200/80 transition-transform hover:scale-[1.02]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={offer.bannerImageUrl}
          width={300}
          height={250}
          alt={offer.ctaLabel}
          className="h-auto max-w-full border-0"
        />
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

/**
 * 予算ずらし枠の直下に配置する「愛車査定で予算アップ」導線
 */
export function AppraisalAffiliateBanner() {
  const { appraisal, isPreviewMode } = getAffiliateOffers();
  if (!appraisal.url && !isPreviewMode) return null;

  return (
    <aside className="rounded-2xl border-2 border-amber-300/80 bg-gradient-to-r from-amber-50 via-orange-50/80 to-white p-5 shadow-md shadow-amber-100/60 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-amber-200/80 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
              PR
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-800">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              {appraisal.badge}
            </span>
          </div>
          <h3 className="text-base font-extrabold text-slate-900 sm:text-lg">
            {appraisal.title}
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
            {appraisal.description}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {appraisal.highlights.map((h) => (
              <span
                key={h}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-amber-900 shadow-sm ring-1 ring-amber-200/70"
              >
                <Check className="h-3 w-3 text-amber-600" />
                {h}
              </span>
            ))}
          </div>
        </div>

        <OfferAction offer={appraisal} theme="slate" />
      </div>
    </aside>
  );
}

/**
 * 「保険・カーリース」関連サービス導線
 */
export function RelatedServicesSection() {
  const { secondary, isPreviewMode } = getAffiliateOffers();
  const visibleOffers = secondary.filter((o) => o.url || isPreviewMode);
  if (visibleOffers.length === 0) return null;

  const isSingle = visibleOffers.length === 1;

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
          PR
        </span>
        <h2 className="text-sm font-extrabold text-slate-800">
          中古車購入とあわせてチェックしたいおすすめサービス
        </h2>
      </div>

      <div className={`grid gap-4 ${isSingle ? "grid-cols-1" : "md:grid-cols-2"}`}>
        {visibleOffers.map((offer) => {
          const isInsurance = offer.id === "insurance";
          const cardTheme = isInsurance
            ? "border-emerald-200/90 bg-gradient-to-br from-emerald-50/90 via-teal-50/50 to-white shadow-emerald-100/60"
            : "border-blue-200/90 bg-gradient-to-br from-sky-50/95 via-blue-50/60 to-indigo-50/50 shadow-blue-100/60";
          const iconBoxTheme = isInsurance
            ? "bg-emerald-600 text-white"
            : "bg-gradient-to-br from-blue-600 to-indigo-600 text-white";
          const badgeTheme = isInsurance
            ? "text-emerald-700"
            : "text-blue-700";
          const pillTheme = isInsurance
            ? "text-emerald-900 ring-emerald-200/80"
            : "text-blue-900 ring-blue-200/80";
          const checkTheme = isInsurance
            ? "text-emerald-600"
            : "text-blue-600";

          return (
            <div
              key={offer.id}
              className={`rounded-2xl border-2 p-5 shadow-md transition-all hover:shadow-lg sm:p-6 ${cardTheme}`}
            >
              <div
                className={`flex flex-col justify-between gap-5 ${
                  isSingle ? "lg:flex-row lg:items-center" : ""
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm ${iconBoxTheme}`}
                    >
                      {isInsurance ? (
                        <ShieldCheck className="h-5 w-5" />
                      ) : (
                        <Wallet className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <span
                        className={`text-xs font-extrabold ${badgeTheme}`}
                      >
                        {offer.badge}
                      </span>
                      <h3 className="text-base font-extrabold leading-snug text-slate-900 sm:text-lg">
                        {offer.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {offer.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {offer.highlights.map((h) => (
                      <span
                        key={h}
                        className={`inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold shadow-sm ring-1 ${pillTheme}`}
                      >
                        <Check className={`h-3 w-3 ${checkTheme}`} />
                        {h}
                      </span>
                    ))}
                  </div>

                  {offer.bannerImageUrl && (
                    <div className="pt-2">
                      <OfferAction
                        offer={offer}
                        theme={isInsurance ? "emerald" : "blue"}
                        includePixel={false}
                      />
                    </div>
                  )}
                </div>

                {offer.bannerImageUrl ? (
                  <OfferBannerImage offer={offer} />
                ) : (
                  <div className={isSingle ? "shrink-0" : "pt-1"}>
                    <OfferAction
                      offer={offer}
                      theme={isInsurance ? "emerald" : "blue"}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
