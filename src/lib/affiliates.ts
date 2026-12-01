export const SITE_NAME =
  process.env.NEXT_PUBLIC_SITE_NAME || "くるま発見AI";

export const SITE_TAGLINE = "言葉で探す、あなたにぴったりの一台";

export interface AffiliateOffer {
  id: "appraisal" | "insurance" | "lease";
  badge: string;
  title: string;
  description: string;
  highlights: string[];
  ctaLabel: string;
  url: string | null;
  bannerImageUrl: string | null;
  trackingPixelUrl: string | null;
  envVarName: string;
}

export function getAffiliateOffers(): {
  appraisal: AffiliateOffer;
  secondary: AffiliateOffer[];
  isPreviewMode: boolean;
} {
  const isPreviewMode =
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_AFFILIATE_PREVIEW === "true";

  const appraisal: AffiliateOffer = {
    id: "appraisal",
    badge: "予算アップのコツ",
    title: "今の愛車を査定して、予算を＋20万円アップしませんか？",
    description:
      "下取りよりも一括査定で高く売れるケースが多く、狙える車種のグレードや状態が一気に広がります。",
    highlights: ["無料・WEBで完結", "下取りより高額査定も", "購入予算をアップ"],
    ctaLabel:
      process.env.NEXT_PUBLIC_AFFILIATE_APPRAISAL_TEXT ||
      "無料で愛車の相場をチェック",
    url: process.env.NEXT_PUBLIC_AFFILIATE_APPRAISAL_URL || null,
    bannerImageUrl:
      process.env.NEXT_PUBLIC_AFFILIATE_APPRAISAL_BANNER_URL || null,
    trackingPixelUrl:
      process.env.NEXT_PUBLIC_AFFILIATE_APPRAISAL_PIXEL_URL || null,
    envVarName: "NEXT_PUBLIC_AFFILIATE_APPRAISAL_URL",
  };

  const secondary: AffiliateOffer[] = [
    {
      id: "insurance",
      badge: "維持費を節約",
      title: "自動車保険を一括比較して、毎年の維持費を下げる",
      description:
        "同じ補償内容でも保険会社によって年間数万円の差が出ることがあります。購入前の相場確認にも便利です。",
      highlights: ["無料で一括比較", "最安プランを即チェック", "購入前の相場確認OK"],
      ctaLabel:
        process.env.NEXT_PUBLIC_AFFILIATE_INSURANCE_TEXT ||
        "保険料を無料で見積もる",
      url: process.env.NEXT_PUBLIC_AFFILIATE_INSURANCE_URL || null,
      bannerImageUrl:
        process.env.NEXT_PUBLIC_AFFILIATE_INSURANCE_BANNER_URL || null,
      trackingPixelUrl:
        process.env.NEXT_PUBLIC_AFFILIATE_INSURANCE_PIXEL_URL || null,
      envVarName: "NEXT_PUBLIC_AFFILIATE_INSURANCE_URL",
    },
    {
      id: "lease",
      badge: "初期費用0円・定額プラン",
      title: "一括購入と迷ったら？頭金0円・月々定額のカーリースも比較",
      description:
        "車検・税金コミコミの定額プランなら、まとまった購入予算がなくても状態の良い車にすぐ乗れます。",
      highlights: ["頭金0円スタート", "車検・税金コミコミ", "月々ずっと定額"],
      ctaLabel:
        process.env.NEXT_PUBLIC_AFFILIATE_LEASE_TEXT || "月額プランを見てみる",
      url: process.env.NEXT_PUBLIC_AFFILIATE_LEASE_URL || null,
      bannerImageUrl:
        process.env.NEXT_PUBLIC_AFFILIATE_LEASE_BANNER_URL || null,
      trackingPixelUrl:
        process.env.NEXT_PUBLIC_AFFILIATE_LEASE_PIXEL_URL || null,
      envVarName: "NEXT_PUBLIC_AFFILIATE_LEASE_URL",
    },
  ];

  return { appraisal, secondary, isPreviewMode };
}
