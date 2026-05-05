import Link from "next/link";
import Image from "next/image";

import { type Locale, withLang } from "@/lib/locale";

type FooterLink = {
  label: string;
  href?: string;
  external?: boolean;
};

const footerCopy: Record<
  Locale,
  {
    companyTitle: string;
    companyLinks: FooterLink[];
    approachTitle: string;
    approachLinks: FooterLink[];
    contactTitle: string;
    contactLinks: FooterLink[];
    copyright: string;
  }
> = {
  th: {
    companyTitle: "ข้อมูลองค์กร",
    companyLinks: [
      { label: "ข้อกำหนดทางกฎหมาย", href: "/legal?section=legal-notice" },
      { label: "นโยบายความเป็นส่วนตัว", href: "/legal?section=privacy" },
      { label: "เงื่อนไขการให้บริการ", href: "/legal?section=terms" },
    ],
    approachTitle: "แนวทางการดำเนินงาน",
    approachLinks: [
      { label: "ความยั่งยืน", href: "/logistics" },
      { label: "เครือข่ายการขนส่ง", href: "/logistics" },
      { label: "มาตรฐานการคัดสรร", href: "/logistics" },
    ],
    contactTitle: "ติดต่อเรา",
    contactLinks: [
      { label: "สำนักงานใหญ่", href: "/contact" },
      {
        label: "388/65-388/66 ถนนนวลจันทร์ แขวงนวลจันทร์ เขตบึงกุ่ม กรุงเทพมหานคร 10230",
        href: "https://maps.google.com/?q=388/65-388/66%20Nuan%20Chan%20Road%20Bueng%20Kum%20Bangkok%2010230",
        external: true,
      },
      { label: "โทร: 085-289-2451 (คุณหงษ์) , 097-296-9959 (คุณมิน)" },
      { label: "อีเมล: contact@asianoversea-trading.com", href: "mailto:contact@asianoversea-trading.com", external: true },
    ],
    copyright: "© 2024 เอเชียน โอเวอร์ซี เทรดดิ้ง สงวนลิขสิทธิ์ทั้งหมด",
  },
  en: {
    companyTitle: "Company Information",
    companyLinks: [
      { label: "Legal Notice", href: "/legal?section=legal-notice" },
      { label: "Privacy Policy", href: "/legal?section=privacy" },
      { label: "Terms of Service", href: "/legal?section=terms" },
    ],
    approachTitle: "Operating Principles",
    approachLinks: [
      { label: "Sustainability", href: "/logistics" },
      { label: "Logistics Network", href: "/logistics" },
      { label: "Selection Standards", href: "/logistics" },
    ],
    contactTitle: "Contact Us",
    contactLinks: [
      { label: "Head Office", href: "/contact" },
      {
        label: "388/65-388/66 Nuan Chan Road, Nuan Chan, Bueng Kum, Bangkok 10230",
        href: "https://maps.google.com/?q=388/65-388/66%20Nuan%20Chan%20Road%20Bueng%20Kum%20Bangkok%2010230",
        external: true,
      },
      { label: "Tel: 085-289-2451 (Khun Hong) , 097-296-9959 (Khun Min)" },
      { label: "Email: contact@asianoversea-trading.com", href: "mailto:contact@asianoversea-trading.com", external: true },
    ],
    copyright: "© 2024 Asian Overseas Trading. All rights reserved.",
  },
  zh: {
    companyTitle: "企业信息",
    companyLinks: [
      { label: "法律条款", href: "/legal?section=legal-notice" },
      { label: "隐私政策", href: "/legal?section=privacy" },
      { label: "服务条款", href: "/legal?section=terms" },
    ],
    approachTitle: "运营方向",
    approachLinks: [
      { label: "可持续发展", href: "/logistics" },
      { label: "运输网络", href: "/logistics" },
      { label: "精选标准", href: "/logistics" },
    ],
    contactTitle: "联系我们",
    contactLinks: [
      { label: "总部地址", href: "/contact" },
      {
        label: "388/65-388/66 Nuan Chan Road, Nuan Chan, Bueng Kum, Bangkok 10230, 泰国",
        href: "https://maps.google.com/?q=388/65-388/66%20Nuan%20Chan%20Road%20Bueng%20Kum%20Bangkok%2010230",
        external: true,
      },
      { label: "电话: 085-289-2451 (Khun Hong) , 097-296-9959 (Khun Min)" },
      { label: "邮箱: contact@asianoversea-trading.com", href: "mailto:contact@asianoversea-trading.com", external: true },
    ],
    copyright: "© 2024 亚洲海外贸易 版权所有",
  },
};

export function SiteFooter({ locale }: { locale: Locale }) {
  const copy = footerCopy[locale];

  const renderLink = (item: FooterLink) => {
    const className = "transition-colors duration-200 hover:text-white";

    if (!item.href) {
      return <span>{item.label}</span>;
    }

    if (item.external) {
      return (
        <a href={item.href} target="_blank" rel="noreferrer" className={className}>
          {item.label}
        </a>
      );
    }

    return (
      <Link href={withLang(item.href, locale)} className={className}>
        {item.label}
      </Link>
    );
  };

  return (
    <footer className="bg-[var(--brand-primary)] px-4 py-12 text-white sm:px-6 md:px-8 lg:px-10 lg:py-16 xl:px-12 transition-colors duration-500">
      <div className="mx-auto max-w-screen-2xl border-t border-white/12 pt-10 sm:pt-16">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 xl:gap-20">
          <div className="flex items-start justify-center sm:justify-start lg:col-span-1">
            <div className="relative h-[160px] w-[160px] sm:h-[180px] sm:w-[180px] lg:h-[210px] lg:w-[210px] -mt-4">
              <Image
                src="/logo-footer-final.png"
                alt="Asian Overseas Trading Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>

          <div className="text-center sm:text-left">
            <h3 className="font-[family-name:var(--font-montserrat)] text-lg font-bold tracking-[-0.02em] text-[var(--brand-footer-heading)]">
              {copy.companyTitle}
            </h3>
            <ul className="mt-5 space-y-3 text-base text-white/72">
              {copy.companyLinks.map((item) => (
                <li key={item.label}>{renderLink(item)}</li>
              ))}
            </ul>
          </div>

          <div className="text-center sm:text-left">
            <h3 className="font-[family-name:var(--font-montserrat)] text-lg font-bold tracking-[-0.02em] text-[var(--brand-footer-heading)]">
              {copy.approachTitle}
            </h3>
            <ul className="mt-5 space-y-3 text-base text-white/72">
              {copy.approachLinks.map((item) => (
                <li key={item.label}>{renderLink(item)}</li>
              ))}
            </ul>
          </div>

          <div className="text-center sm:text-left">
            <h3 className="font-[family-name:var(--font-montserrat)] text-lg font-bold tracking-[-0.02em] text-[var(--brand-footer-heading)]">
              {copy.contactTitle}
            </h3>
            <ul className="mt-5 space-y-3 text-base text-white/72">
              {copy.contactLinks.map((item) => (
                <li key={item.label} className="break-words">{renderLink(item)}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8 text-center text-sm sm:text-base text-white/56">
          {copy.copyright}
        </div>
      </div>
    </footer>
  );
}
