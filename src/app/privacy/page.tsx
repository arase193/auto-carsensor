import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CarFront } from "lucide-react";
import { SITE_NAME } from "@/lib/affiliates";

export const metadata: Metadata = {
  title: `プライバシーポリシー・免責事項 | ${SITE_NAME}`,
  description: `${SITE_NAME}のプライバシーポリシー、広告配信、アクセス解析および免責事項について`,
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-slate-900 hover:opacity-80"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 text-white">
              <CarFront className="h-4 w-4" />
            </div>
            <span className="text-base font-extrabold">{SITE_NAME}</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            トップへ戻る
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <article className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              プライバシーポリシー・免責事項
            </h1>
            <p className="mt-2 text-xs text-slate-400">
              最終更新日：2026年12月1日
            </p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-base font-bold text-slate-900">
              1. 当サービスについて
            </h2>
            <p>
              {SITE_NAME}（以下「当サイト」）は、ユーザーの自然な言葉から生成AIを用いて中古車選びの候補を提案し、外部の中古車検索サイトへ案内する独立したWebサービスです。
              当サイトは株式会社リクルートおよび「カーセンサー」の公式サービスではありません。
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-base font-bold text-slate-900">
              2. 入力データとブラウザ保存情報（localStorage）
            </h2>
            <p>
              当サイトで入力された検索条件は、おすすめ車種の提案を生成する目的でのみ生成AI（Google
              Gemini API）へ送信されます。氏名・住所・電話番号・メールアドレスなどの個人情報は入力しないようお願いいたします。
            </p>
            <p>
              また、お気に入り車種・検索履歴・選択中の都道府県・1日の利用回数カウントは、ユーザーご自身のブラウザ内（localStorage）にのみ保存され、当サイト運営者のデータベースには保存されません。
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-base font-bold text-slate-900">
              3. アクセス解析ツールについて
            </h2>
            <p>
              当サイトでは、サイトの利用状況を把握しサービス改善に役立てるため、Vercel
              Web Analytics を利用しています。Vercel Web Analytics
              は個人を特定するCookieを使用せず、匿名化された統計情報（閲覧ページ、流入元、端末種別など）のみを収集します。
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-base font-bold text-slate-900">
              4. 広告・アフィリエイトプログラムについて（PR表記）
            </h2>
            <p>
              当サイトでは、車の一括査定、自動車保険の見積もり、カーリース等の関連サービスを紹介するにあたり、第三者配信のアフィリエイトプログラム（A8.net、バリューコマース、アクセストレード等）を利用する場合があります。
              該当するリンクには「PR」表記を付しており、リンク経由で商品・サービスのお申し込みがあった場合、当サイトに紹介料が支払われることがあります。
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-base font-bold text-slate-900">
              5. 免責事項
            </h2>
            <p>
              当サイトが提示する車種情報・想定相場・おすすめポイント等は生成AIによる参考情報であり、正確性・最新性・完全性を保証するものではありません。
              実際の車両在庫、販売価格、支払総額、装備、契約条件等につきましては、必ず遷移先の外部サイトおよび各販売店にて直接ご確認ください。
            </p>
            <p>
              当サイトの利用および遷移先の外部サイトで生じた損害・トラブル等について、当サイト運営者は一切の責任を負いかねます。
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}
