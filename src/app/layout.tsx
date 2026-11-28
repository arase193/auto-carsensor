import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AIカーセンサー検索 | 言葉で探す、あなたにぴったりの一台",
  description:
    "漠然とした車のイメージを自然な言葉で入力するだけで、生成AIがぴったりの車種と予算を少しずらした発見枠を提案し、カーセンサーの検索結果へ繋ぎます。",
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
