import type { Metadata } from "next";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/affiliates";
import "./globals.css";

export const metadata: Metadata = {
  title: `${SITE_NAME} | ${SITE_TAGLINE}`,
  description:
    "漠然とした車のイメージを自然な言葉で入力するだけで、生成AIがぴったりの車種と予算を少しずらした発見枠を提案。そのまま中古車在庫をチェックできます。",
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
      </body>
    </html>
  );
}
