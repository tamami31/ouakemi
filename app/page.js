import Link from 'next/link';
import { FaXTwitter } from 'react-icons/fa6';
import { FaInstagram } from 'react-icons/fa';
import FlowBackground from './_background/FlowBackground';
import IntroRoot from './_intro/IntroRoot';

export default function Home() {
  return (
    <IntroRoot className="grid grid-rows-[1fr_auto_1fr] justify-items-center min-h-svh p-8 gap-4 overflow-clip">
      <FlowBackground />
      <div className="intro-lift row-start-2 grid gap-8 md:justify-items-center [--title-half:1.25rem] md:[--title-half:1.5rem]">
        <div className="grid gap-6 md:justify-items-center">
          <h1 className="intro-title text-4xl md:text-5xl font-[500]">王朱海の招福占い</h1>
          <h2 className="intro-rise text-xl md:text-2xl font-[500] pl-1 md:pl-0" style={{ '--i': 0 }}>
            現在診断ページを作成中です
          </h2>
        </div>

        {/* PC では文字の中心をタイトルにそろえるため、絵文字・アイコンと余白の半分だけ左へ寄せる */}
        <div className="grid gap-3 pl-2 md:justify-items-center md:pl-0">
          <h3 className="intro-rise text-base md:text-lg font-[500] mb-2 md:-translate-x-[0.625em]" style={{ '--i': 1 }}>
            🔮 SNSで占いを毎日更新中
          </h3>
          <a
            href="https://x.com/ouakemi"
            target="_blank"
            rel="noopener noreferrer"
            className="intro-rise group flex items-center gap-2 md:-translate-x-3.5 hover:text-[#6f5298] group-hover:font-[600] transition-all duration-300"
            style={{ '--i': 2 }}
          >
            <FaXTwitter className="text-xl" />
            <div className="font-normal">@ouakemi</div>
          </a>
          <a
            href="https://www.instagram.com/ouakemi_fortune"
            target="_blank"
            rel="noopener noreferrer"
            className="intro-rise group flex items-center gap-2 md:-translate-x-3.5 hover:text-[#6f5298] group-hover:font-[600] transition-all duration-300"
            style={{ '--i': 3 }}
          >
            <FaInstagram className="text-xl" />
            <div className="font-normal">@ouakemi_fortune</div>
          </a>
        </div>
      </div>

      <footer className="intro-last row-start-3 self-end">
        <Link href="/privacy" className="text-sm underline hover:text-[#6f5298]">
          プライバシーポリシー
        </Link>
      </footer>
    </IntroRoot>
  );
}
