import Link from 'next/link';
import { FaXTwitter } from 'react-icons/fa6';
import { FaInstagram } from 'react-icons/fa';

export default function Home() {
  return (
    <div className="grid grid-rows-[1fr_auto] items-center justify-items-center min-h-screen p-8 gap-16">
      <div className="grid gap-8">
        <div className="grid gap-6">
          <h1 className="text-4xl md:text-5xl font-[500]">王朱海の招福占い</h1>
          <h2 className="text-xl md:text-2xl font-[500] pl-1">
            現在診断ページを作成中です
          </h2>
        </div>

        <div className="grid gap-3 pl-2">
          <h3 className="text-base md:text-lg font-[500] mb-2">
            🔮 SNSで占いを毎日更新中
          </h3>
          <a
            href="https://x.com/ouakemi"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 hover:text-[#6f5298] group-hover:font-[600] transition-all duration-300"
          >
            <FaXTwitter className="text-xl" />
            <div className="font-normal">@ouakemi</div>
          </a>
          <a
            href="https://www.instagram.com/ouakemi_fortune"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 hover:text-[#6f5298] group-hover:font-[600] transition-all duration-300"
          >
            <FaInstagram className="text-xl" />
            <div className="font-normal">@ouakemi_fortune</div>
          </a>
        </div>
      </div>

      <footer>
        <Link href="/privacy" className="text-sm underline hover:text-[#6f5298]">
          プライバシーポリシー
        </Link>
      </footer>
    </div>
  );
}
