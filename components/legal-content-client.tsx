"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type Locale } from "@/lib/locale";

type LegalSection = "legal-notice" | "privacy" | "terms" | "cookies";
const legalSectionIds: LegalSection[] = ["legal-notice", "privacy", "terms", "cookies"];

export type LegalDocumentSection = {
  label?: string;
  title?: string;
  body?: string;
};

export type LegalDocumentsBySection = Partial<Record<LegalSection, LegalDocumentSection>>;

function isLegalSection(value: string | null): value is LegalSection {
  return legalSectionIds.includes(value as LegalSection);
}

interface LegalContent {
  title: string;
  sections: Array<{
    id: LegalSection;
    label: string;
    content: ReactNode;
  }>;
}

const legalData: Record<Locale, LegalContent> = {
  th: {
    title: "ข้อกำหนดทางกฎหมาย",
    sections: [
      {
        id: "legal-notice",
        label: "ข้อกำหนดทางกฎหมาย",
        content: (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[var(--brand-primary)]">ประกาศทางกฎหมาย</h3>
            <p className="leading-relaxed text-slate-600">
              ยินดีต้อนรับสู่เว็บไซต์ของ บริษัท เอเชียน โอเวอร์ซี เทรดดิ้ง จำกัด การเข้าถึงและใช้งานเว็บไซต์นี้อยู่ภายใต้ข้อกำหนดและเงื่อนไขดังต่อไปนี้
            </p>
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800">1. ความเป็นเจ้าของทรัพย์สินทางปัญญา</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                เนื้อหาทั้งหมดบนเว็บไซต์นี้ รวมถึงแต่ไม่จำกัดเพียง ข้อความ กราฟิก โลโก้ รูปภาพ และซอฟต์แวร์ เป็นทรัพย์สินของ บริษัท เอเชียน โอเวอร์ซี เทรดดิ้ง จำกัด และได้รับการคุ้มครองตามกฎหมายลิขสิทธิ์
              </p>
              <h4 className="font-bold text-slate-800">2. การจำกัดความรับผิด</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                บริษัทฯ พยายามอย่างเต็มที่เพื่อให้ข้อมูลบนเว็บไซต์มีความถูกต้องและเป็นปัจจุบัน อย่างไรก็ตาม บริษัทฯ ไม่รับรองหรือรับประกันความถูกต้องสมบูรณ์ของข้อมูลดังกล่าว
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "privacy",
        label: "นโยบายความเป็นส่วนตัว",
        content: (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[var(--brand-primary)]">นโยบายความเป็นส่วนตัว</h3>
            <p className="leading-relaxed text-slate-600">
              บริษัทฯ ให้ความสำคัญกับการคุ้มครองข้อมูลส่วนบุคคลของคุณ นโยบายนี้อธิบายถึงวิธีการที่เรารวบรวม ใช้ และป้องกันข้อมูลของคุณ
            </p>
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800">การรวบรวมข้อมูล</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                เรารวบรวมข้อมูลที่จำเป็นเพื่อการให้บริการและปรับปรุงประสบการณ์การใช้งานของคุณ เช่น ชื่อ อีเมล และเบอร์โทรศัพท์ เมื่อคุณติดต่อเราผ่านฟอร์ม
              </p>
              <h4 className="font-bold text-slate-800">การใช้ข้อมูล</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                ข้อมูลของคุณจะถูกใช้เพื่อการสื่อสาร ตอบข้อซักถาม และนำเสนอข้อมูลผลิตภัณฑ์ที่ตรงความต้องการของคุณเท่านั้น
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "terms",
        label: "เงื่อนไขการให้บริการ",
        content: (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[var(--brand-primary)]">เงื่อนไขการให้บริการ</h3>
            <p className="leading-relaxed text-slate-600">
              การใช้งานเว็บไซต์นี้ถือว่าคุณยอมรับเงื่อนไขการให้บริการที่ระบุไว้
            </p>
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800">การใช้งานที่ยอมรับได้</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                คุณตกลงที่จะไม่ใช้งานเว็บไซต์นี้เพื่อวัตถุประสงค์ที่ผิดกฎหมาย หรือในทางที่อาจสร้างความเสียหายต่อชื่อเสียงของบริษัทฯ
              </p>
              <h4 className="font-bold text-slate-800">การแก้ไขเปลี่ยนแปลง</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                บริษัทฯ ขอสงวนสิทธิ์ในการเปลี่ยนแปลงเงื่อนไขเหล่านี้ได้ตลอดเวลาโดยไม่ต้องแจ้งให้ทราบล่วงหน้า
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "cookies",
        label: "นโยบายคุกกี้",
        content: (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[var(--brand-primary)]">นโยบายคุกกี้</h3>
            <p className="leading-relaxed text-slate-600">
              เว็บไซต์นี้อาจใช้คุกกี้เพื่อจดจำการตั้งค่าภาษา ปรับปรุงประสบการณ์การใช้งาน และวิเคราะห์ประสิทธิภาพของเว็บไซต์
            </p>
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800">การใช้งานคุกกี้</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                คุกกี้ที่จำเป็นช่วยให้เว็บไซต์ทำงานได้ถูกต้อง ส่วนคุกกี้ด้านประสิทธิภาพช่วยให้เราปรับปรุงเนื้อหาและบริการให้เหมาะสมยิ่งขึ้น
              </p>
              <h4 className="font-bold text-slate-800">การจัดการคุกกี้</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                คุณสามารถจัดการหรือลบคุกกี้ผ่านการตั้งค่าของเบราว์เซอร์ได้ตามต้องการ
              </p>
            </div>
          </div>
        ),
      },
    ],
  },
  en: {
    title: "Legal Information",
    sections: [
      {
        id: "legal-notice",
        label: "Legal Notice",
        content: (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[var(--brand-primary)]">Legal Notice</h3>
            <p className="leading-relaxed text-slate-600">
              Welcome to the website of Asian Overseas Trading Co., Ltd. Access to and use of this website are subject to the following terms and conditions.
            </p>
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800">1. Intellectual Property Ownership</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                All content on this website, including but not limited to text, graphics, logos, images, and software, is the property of Asian Overseas Trading Co., Ltd. and is protected by copyright laws.
              </p>
              <h4 className="font-bold text-slate-800">2. Limitation of Liability</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                The Company makes every effort to ensure that the information on the website is accurate and up-to-date. However, the Company does not represent or warrant the complete accuracy of such information.
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "privacy",
        label: "Privacy Policy",
        content: (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[var(--brand-primary)]">Privacy Policy</h3>
            <p className="leading-relaxed text-slate-600">
              The Company values the protection of your personal information. This policy explains how we collect, use, and protect your information.
            </p>
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800">Data Collection</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                We collect information necessary to provide services and improve your user experience, such as name, email, and telephone number when you contact us via forms.
              </p>
              <h4 className="font-bold text-slate-800">Data Use</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                Your information will only be used for communication, responding to inquiries, and presenting product information that meets your needs.
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "terms",
        label: "Terms of Service",
        content: (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[var(--brand-primary)]">Terms of Service</h3>
            <p className="leading-relaxed text-slate-600">
              By using this website, you agree to the specified terms of service.
            </p>
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800">Acceptable Use</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                You agree not to use this website for illegal purposes or in any way that may damage the Company&apos;s reputation.
              </p>
              <h4 className="font-bold text-slate-800">Amendments</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                The Company reserves the right to change these terms at any time without prior notice.
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "cookies",
        label: "Cookies Policy",
        content: (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[var(--brand-primary)]">Cookies Policy</h3>
            <p className="leading-relaxed text-slate-600">
              This website may use cookies to remember language preferences, improve browsing experience, and understand website performance.
            </p>
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800">How Cookies Are Used</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                Essential cookies help the website function correctly, while performance cookies help us improve content and services.
              </p>
              <h4 className="font-bold text-slate-800">Managing Cookies</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                You can manage or remove cookies through your browser settings at any time.
              </p>
            </div>
          </div>
        ),
      },
    ],
  },
  zh: {
    title: "法律条款",
    sections: [
      {
        id: "legal-notice",
        label: "法律公告",
        content: (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[var(--brand-primary)]">法律公告</h3>
            <p className="leading-relaxed text-slate-600">
              欢迎访问亚洲海外贸易有限公司网站。访问和使用本网站须遵守以下条款和条件。
            </p>
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800">1. 知识产权归属</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                本网站上的所有内容，包括但不限于文本、图形、徽标、图像和软件，均属于亚洲海外贸易有限公司所有，并受版权法保护。
              </p>
              <h4 className="font-bold text-slate-800">2. 责任限制</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                公司尽一切努力确保网站上的信息准确且及时。但是，公司不代表或保证此类信息的完整准确性。
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "privacy",
        label: "隐私政策",
        content: (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[var(--brand-primary)]">隐私政策</h3>
            <p className="leading-relaxed text-slate-600">
              公司重视对您个人信息的保护。本政策解释了我们如何收集、使用和保护您的信息。
            </p>
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800">数据收集</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                我们收集提供服务和改善您的用户体验所需的信息，例如当您通过表格联系我们时的姓名、电子邮件和电话号码。
              </p>
              <h4 className="font-bold text-slate-800">数据使用</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                您的信息仅用于沟通、回复查询以及展示满足您需求的产品信息。
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "terms",
        label: "服务条款",
        content: (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[var(--brand-primary)]">服务条款</h3>
            <p className="leading-relaxed text-slate-600">
              使用本网站即表示您同意指定的服务条款。
            </p>
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800">可接受的使用</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                您同意不将本网站用于非法目的，或以任何可能损害公司声誉的方式使用。
              </p>
              <h4 className="font-bold text-slate-800">修订</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                公司保留随时更改这些条款的权利，恕不另行通知。
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "cookies",
        label: "Cookie 政策",
        content: (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[var(--brand-primary)]">Cookie 政策</h3>
            <p className="leading-relaxed text-slate-600">
              本网站可能使用 Cookie 来记住语言偏好、改善浏览体验，并了解网站性能。
            </p>
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800">Cookie 的使用方式</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                必要 Cookie 可帮助网站正常运行，性能 Cookie 则帮助我们改进内容与服务。
              </p>
              <h4 className="font-bold text-slate-800">管理 Cookie</h4>
              <p className="text-sm leading-relaxed text-slate-600">
                您可以随时通过浏览器设置管理或删除 Cookie。
              </p>
            </div>
          </div>
        ),
      },
    ],
  },
};

export function LegalContentClient({
  lang,
  documents = {},
}: {
  lang: Locale;
  documents?: LegalDocumentsBySection;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedSection = searchParams.get("section");
  const activeSection = isLegalSection(requestedSection) ? requestedSection : "legal-notice";

  const handleSectionChange = (sectionId: LegalSection) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("section", sectionId);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const data = legalData[lang];
  const activeDocument = documents[activeSection];
  const activeFallback = data.sections.find((s) => s.id === activeSection);
  const hasDynamicContent = Boolean(activeDocument?.title || activeDocument?.body);

  return (
    <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-10 lg:grid-cols-[1fr_3.2fr] lg:gap-20">
      {/* Sidebar Navigation */}
      <aside className="lg:sticky lg:top-32 h-fit">
        <nav className="flex flex-row overflow-x-auto gap-2 pb-4 no-scrollbar lg:flex-col lg:space-y-2 lg:overflow-visible lg:pb-0">
          {data.sections.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => handleSectionChange(section.id)}
              className={`group flex shrink-0 items-center justify-between rounded-2xl px-6 py-4 text-left transition-all duration-500 ${
                activeSection === section.id
                  ? "bg-[var(--brand-primary)] text-white shadow-xl shadow-[var(--brand-primary)]/20"
                  : "bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <span className="font-bold tracking-tight whitespace-nowrap">{documents[section.id]?.label || section.label}</span>
              <div className={`hidden lg:block h-1.5 w-1.5 rounded-full transition-all duration-500 ${
                activeSection === section.id ? "bg-[#D4AF37] scale-150" : "bg-slate-200 group-hover:bg-slate-400"
              }`} />
            </button>
          ))}
        </nav>
        
        <div className="mt-12 hidden lg:block rounded-[2.5rem] bg-slate-50 p-10 border border-slate-100/50">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#D4AF37]">Need assistance?</p>
          <p className="mt-4 text-sm font-medium leading-relaxed text-slate-500">
            If you have any questions regarding our legal frameworks, data processing, or service terms, our dedicated support team is here to help.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <article className="min-h-[600px] rounded-[3rem] bg-white p-8 shadow-sm sm:p-12 lg:p-20 ring-1 ring-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {hasDynamicContent ? (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[var(--brand-primary)]">
              {activeDocument?.title || activeDocument?.label}
            </h3>
            <div className="space-y-4">
              {(activeDocument?.body || "").split(/\n{2,}/).map((paragraph, index) => (
                <p key={index} className="whitespace-pre-line leading-relaxed text-slate-600">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        ) : (
          activeFallback?.content
        )}
      </article>
    </div>
  );
}
