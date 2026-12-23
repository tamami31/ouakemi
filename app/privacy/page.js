import Link from 'next/link';

export const metadata = {
  title: 'プライバシーポリシー | 王朱海の招福占い',
  description: '王朱海の招福占いのプライバシーポリシーです。',
};

export default function Privacy() {
  return (
    <main className="min-h-screen max-w-2xl mx-auto p-8 pb-20 grid content-start gap-8 leading-8">
      <h1 className="text-2xl md:text-3xl font-[500]">プライバシーポリシー</h1>

      <p>
        王朱海（以下「運営者」）は、SNS投稿の準備のため、Googleドライブ連携ツール「rclone」を運営者本人のみが使用しています。
      </p>

      <section className="grid gap-2">
        <h2 className="text-lg font-[500]">1. 取得する情報</h2>
        <p>
          運営者本人のGoogleドライブにある、投稿用の画像と投稿文のファイルを取得します。このツールで、サイト訪問者や第三者のGoogleアカウントの情報を取得することはありません。
        </p>
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-[500]">2. 利用目的</h2>
        <p>取得したファイルは、運営者のSNSアカウントへの投稿にのみ使用します。</p>
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-[500]">3. 保管と共有</h2>
        <p>
          ファイルは運営者が管理するパソコンに保管します。投稿に必要な画像配信サービスとSNSへ送信する場合を除き、第三者に提供しません。
        </p>
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-[500]">4. お問い合わせ</h2>
        <p>
          X（
          <a
            href="https://x.com/ouakemi"
            target="_blank"
            rel="noopener noreferrer"
            className="underline break-all hover:text-[#6f5298]"
          >
            https://x.com/ouakemi
          </a>
          ）のダイレクトメッセージまでご連絡ください。
        </p>
      </section>

      <p>制定日：2026年12月23日</p>

      <Link href="/" className="justify-self-start underline hover:text-[#6f5298]">
        トップページへ戻る
      </Link>
    </main>
  );
}
