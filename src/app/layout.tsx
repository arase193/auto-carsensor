import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/affiliates";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://auto-carsensor.vercel.app";

const description =
  "「予算30万円でかっこいい車」など漠然としたイメージを自然な言葉で入力するだけ。生成AIがぴったりの車種と予算を少しずらした発見枠を提案し、中古車在庫へ繋ぎます。";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${SITE_NAME} | ${SITE_TAGLINE}`,
  description,
  openGraph: {
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description,
    url: siteUrl,
    siteName: SITE_NAME,
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="min-h-screen antialiased selection:bg-orange-200 selection:text-slate-900">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
