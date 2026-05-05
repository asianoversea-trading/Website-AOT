"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { CmsAssetUploadButton } from "@/components/cms-asset-upload-button";
import { CmsLanguageTabs } from "@/components/cms-language-tabs";
import { CmsSaveButton } from "@/components/cms-save-button";
import { CmsSaveToast, type CmsSaveStatus } from "@/components/cms-save-toast";
import { savePageContent } from "@/lib/actions";
import { supabase } from "@/lib/supabase";

type Locale = "th" | "en" | "zh";
type LegalSectionKey = "terms" | "privacy" | "cookies";

type LegalDocumentSection = {
  label: string;
  title: string;
  body: string;
};

type LegalLanguageContent = {
  heroTitle: string[];
  heroBody: string;
  sections: Record<LegalSectionKey, LegalDocumentSection>;
};

type LegalContent = Record<Locale, LegalLanguageContent> & {
  images: {
    hero: string;
  };
};

const sectionOrder: Array<{
  key: LegalSectionKey;
  fallbackTitle: string;
}> = [
  {
    key: "terms",
    fallbackTitle: "Terms of Service",
  },
  {
    key: "privacy",
    fallbackTitle: "Privacy Policy",
  },
  {
    key: "cookies",
    fallbackTitle: "Cookies Policy",
  },
];

const uiCopy: Record<
  Locale,
  {
    kicker: string;
    title: string;
    description: string;
    loading: string;
    save: string;
    saving: string;
    saved: string;
    saveError: string;
    fieldLabel: string;
    fieldHeading: string;
    fieldBody: string;
    heroSection: string;
    heroTitleLine1: string;
    heroTitleLine2: string;
    heroBody: string;
    heroImage: string;
    heroImageHelp: string;
    documentsSection: string;
    sectionDescriptions: Record<LegalSectionKey, string>;
  }
> = {
  th: {
    kicker: "Legal Documents",
    title: "จัดการเอกสารกฎหมาย",
    description:
      "แก้ไขข้อความกฎหมายที่แสดงบนหน้า Legal Information ของเว็บไซต์ โดยแต่ละภาษาสามารถมีเนื้อหา Terms, Privacy และ Cookies แยกกันได้",
    loading: "กำลังโหลดเอกสารกฎหมาย...",
    save: "บันทึก",
    saving: "กำลังบันทึกเอกสารกฎหมาย...",
    saved: "บันทึกเอกสารกฎหมายเรียบร้อย",
    saveError: "ไม่สามารถบันทึกเอกสารกฎหมายได้",
    fieldLabel: "ชื่อเมนู",
    fieldHeading: "หัวข้อ",
    fieldBody: "เนื้อหา",
    heroSection: "Hero",
    heroTitleLine1: "หัวข้อ Hero บรรทัดที่ 1",
    heroTitleLine2: "หัวข้อ Hero บรรทัดที่ 2",
    heroBody: "คำอธิบาย Hero",
    heroImage: "รูปหน้าปกด้านบน",
    heroImageHelp: "รูปนี้จะแสดงเป็นภาพหน้าปกด้านบนของหน้ากฎหมายบนเว็บไซต์",
    documentsSection: "Legal sections",
    sectionDescriptions: {
      terms: "ข้อกำหนดการใช้บริการ เงื่อนไขการใช้งาน และขอบเขตความรับผิดชอบ",
      privacy: "การเก็บ ใช้ ดูแลรักษา และคุ้มครองข้อมูลส่วนบุคคลของผู้ใช้งาน",
      cookies: "การใช้คุกกี้ การตั้งค่าผ่านเบราว์เซอร์ และข้อความเกี่ยวกับ analytics",
    },
  },
  en: {
    kicker: "Legal Documents",
    title: "Edit Legal Content",
    description:
      "Manage the legal copy that appears on the public Legal Information page. Each language can have separate terms, privacy, and cookies content.",
    loading: "Loading legal documents...",
    save: "Save",
    saving: "Saving legal documents...",
    saved: "Legal documents saved.",
    saveError: "Unable to save legal documents.",
    fieldLabel: "Navigation Label",
    fieldHeading: "Heading",
    fieldBody: "Body Content",
    heroSection: "Hero",
    heroTitleLine1: "Hero title line 1",
    heroTitleLine2: "Hero title line 2",
    heroBody: "Hero description",
    heroImage: "Top cover image",
    heroImageHelp: "This image appears as the cover at the top of the public Legal page.",
    documentsSection: "Legal sections",
    sectionDescriptions: {
      terms: "Public service terms, acceptable use, and responsibility statements.",
      privacy: "Data collection, use, retention, and user privacy commitments.",
      cookies: "Cookie usage, browser controls, and analytics notices.",
    },
  },
  zh: {
    kicker: "Legal Documents",
    title: "编辑法律内容",
    description:
      "管理显示在网站 Legal Information 页面上的法律文本。每种语言都可以分别编辑服务条款、隐私政策和 Cookie 政策。",
    loading: "正在加载法律文件...",
    save: "保存",
    saving: "正在保存法律文件...",
    saved: "法律文件已保存。",
    saveError: "无法保存法律文件。",
    fieldLabel: "导航名称",
    fieldHeading: "标题",
    fieldBody: "正文内容",
    heroSection: "Hero",
    heroTitleLine1: "Hero 标题第 1 行",
    heroTitleLine2: "Hero 标题第 2 行",
    heroBody: "Hero 描述",
    heroImage: "顶部封面图片",
    heroImageHelp: "此图片会显示在网站法律页面顶部封面。",
    documentsSection: "法律内容",
    sectionDescriptions: {
      terms: "公开服务条款、可接受使用规则与责任说明。",
      privacy: "数据收集、使用、保存以及用户隐私保护承诺。",
      cookies: "Cookie 使用、浏览器控制以及分析工具说明。",
    },
  },
};

const defaultContent: LegalContent = {
  th: {
    heroTitle: ["ข้อกำหนดทางกฎหมาย", "และนโยบายของบริษัท"],
    heroBody: "รายละเอียดข้อกำหนด ประกาศทางกฎหมาย นโยบายความเป็นส่วนตัว และการใช้คุกกี้ของบริษัท",
    sections: {
      terms: {
        label: "Terms of Service",
        title: "Terms of Service",
        body: "By using this website, you agree to the terms and conditions set by Asian Overseas Trading Co., Ltd.\n\nYou agree not to use this website for unlawful activity or any action that may damage the company, its customers, or its business partners.",
      },
      privacy: {
        label: "Privacy Policy",
        title: "Privacy Policy",
        body: "Asian Overseas Trading Co., Ltd. respects your privacy and handles personal information only for communication, customer support, and business inquiry purposes.\n\nInformation submitted through forms may include name, email, phone number, company details, and inquiry content.",
      },
      cookies: {
        label: "Cookies Policy",
        title: "Cookies Policy",
        body: "This website may use cookies to remember language preferences, improve browsing experience, and understand website performance.\n\nYou can manage or remove cookies through your browser settings at any time.",
      },
    },
  },
  en: {
    heroTitle: ["Legal Information", "Company Policies"],
    heroBody: "Details of legal notices, terms of service, privacy policies, and cookies policy.",
    sections: {
      terms: {
        label: "Terms of Service",
        title: "Terms of Service",
        body: "By using this website, you agree to the terms and conditions set by Asian Overseas Trading Co., Ltd.\n\nYou agree not to use this website for unlawful activity or any action that may damage the company, its customers, or its business partners.",
      },
      privacy: {
        label: "Privacy Policy",
        title: "Privacy Policy",
        body: "Asian Overseas Trading Co., Ltd. respects your privacy and handles personal information only for communication, customer support, and business inquiry purposes.\n\nInformation submitted through forms may include name, email, phone number, company details, and inquiry content.",
      },
      cookies: {
        label: "Cookies Policy",
        title: "Cookies Policy",
        body: "This website may use cookies to remember language preferences, improve browsing experience, and understand website performance.\n\nYou can manage or remove cookies through your browser settings at any time.",
      },
    },
  },
  zh: {
    heroTitle: ["法律信息", "公司政策"],
    heroBody: "公司法律公告、服务条款、隐私政策和 Cookie 政策详情。",
    sections: {
      terms: {
        label: "Terms of Service",
        title: "Terms of Service",
        body: "By using this website, you agree to the terms and conditions set by Asian Overseas Trading Co., Ltd.\n\nYou agree not to use this website for unlawful activity or any action that may damage the company, its customers, or its business partners.",
      },
      privacy: {
        label: "Privacy Policy",
        title: "Privacy Policy",
        body: "Asian Overseas Trading Co., Ltd. respects your privacy and handles personal information only for communication, customer support, and business inquiry purposes.\n\nInformation submitted through forms may include name, email, phone number, company details, and inquiry content.",
      },
      cookies: {
        label: "Cookies Policy",
        title: "Cookies Policy",
        body: "This website may use cookies to remember language preferences, improve browsing experience, and understand website performance.\n\nYou can manage or remove cookies through your browser settings at any time.",
      },
    },
  },
  images: {
    hero: "/images/hero-home.jpg",
  },
};

function normalizeContent(content: Partial<LegalContent> | null | undefined): LegalContent {
  return {
    th: {
      heroTitle: Array.isArray(content?.th?.heroTitle) ? content.th.heroTitle : defaultContent.th.heroTitle,
      heroBody: content?.th?.heroBody || defaultContent.th.heroBody,
      sections: {
        ...defaultContent.th.sections,
        ...(content?.th?.sections || {}),
      },
    },
    en: {
      heroTitle: Array.isArray(content?.en?.heroTitle) ? content.en.heroTitle : defaultContent.en.heroTitle,
      heroBody: content?.en?.heroBody || defaultContent.en.heroBody,
      sections: {
        ...defaultContent.en.sections,
        ...(content?.en?.sections || {}),
      },
    },
    zh: {
      heroTitle: Array.isArray(content?.zh?.heroTitle) ? content.zh.heroTitle : defaultContent.zh.heroTitle,
      heroBody: content?.zh?.heroBody || defaultContent.zh.heroBody,
      sections: {
        ...defaultContent.zh.sections,
        ...(content?.zh?.sections || {}),
      },
    },
    images: {
      ...defaultContent.images,
      ...(content?.images || {}),
    },
  };
}

export default function LegalDocumentsAdmin() {
  const [activeLang, setActiveLang] = useState<Locale>("en");
  const [adminLang, setAdminLang] = useState<Locale>("en");
  const [content, setContent] = useState<LegalContent>(defaultContent);
  const [isLoading, setIsLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<CmsSaveStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const getLang = (): Locale => {
      const storedLang = localStorage.getItem("admin_lang");
      return storedLang === "th" || storedLang === "en" || storedLang === "zh" ? storedLang : "en";
    };

    const initialLang = getLang();
    setActiveLang(initialLang);
    setAdminLang(initialLang);

    const handleLangChange = () => {
      const nextLang = getLang();
      setActiveLang(nextLang);
      setAdminLang(nextLang);
    };

    window.addEventListener("admin_lang_changed", handleLangChange);
    return () => window.removeEventListener("admin_lang_changed", handleLangChange);
  }, []);

  useEffect(() => {
    async function fetchContent() {
      try {
        const { data, error } = await supabase
          .from("page_content")
          .select("content")
          .eq("page_name", "legal_page")
          .maybeSingle();

        if (error) throw error;
        setContent(normalizeContent(data?.content as Partial<LegalContent> | null));
      } catch (error) {
        console.error("Unable to load legal documents:", error);
        setErrorMessage(error instanceof Error ? error.message : "Unable to load legal documents");
      } finally {
        setIsLoading(false);
      }
    }

    void fetchContent();
  }, []);

  const updateSection = (
    sectionKey: LegalSectionKey,
    field: keyof LegalDocumentSection,
    value: string,
  ) => {
    setContent((prev) => ({
      ...prev,
      [activeLang]: {
        ...prev[activeLang],
        sections: {
          ...prev[activeLang].sections,
          [sectionKey]: {
            ...prev[activeLang].sections[sectionKey],
            [field]: value,
          },
        },
      },
    }));
  };

  const updateHeroTitle = (index: number, value: string) => {
    setContent((prev) => {
      const heroTitle = [...prev[activeLang].heroTitle];
      heroTitle[index] = value;

      return {
        ...prev,
        [activeLang]: {
          ...prev[activeLang],
          heroTitle,
        },
      };
    });
  };

  const updateHeroBody = (value: string) => {
    setContent((prev) => ({
      ...prev,
      [activeLang]: {
        ...prev[activeLang],
        heroBody: value,
      },
    }));
  };

  const updateHeroImage = (value: string) => {
    setContent((prev) => ({
      ...prev,
      images: {
        ...prev.images,
        hero: value,
      },
    }));
  };

  const handleSave = async () => {
    setSaveStatus("saving");
    setErrorMessage(null);

    const result = await savePageContent("legal_page", content);

    if (result.success) {
      setSaveStatus("success");
      return;
    }

    setSaveStatus("error");
    setErrorMessage(result.error || "Unable to save legal documents");
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-4 text-sm font-semibold text-[#002D52] shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin" />
          {uiCopy[adminLang].loading}
        </div>
      </div>
    );
  }

  const copy = uiCopy[adminLang];
  const langContent = content[activeLang];

  return (
    <div className="space-y-10 pb-24">
      <section className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#D4AF37]">
            {copy.kicker}
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#002D52] md:text-5xl">
            {copy.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base font-medium leading-7 text-slate-500">
            {copy.description}
          </p>
        </div>

        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <CmsLanguageTabs activeLang={activeLang} onChange={setActiveLang} />
          <CmsSaveButton
            onClick={handleSave}
            saving={saveStatus === "saving"}
            label={copy.save}
            title={copy.save}
          />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#D4AF37]">
              {copy.heroSection}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#002D52]">
              {langContent.heroTitle.filter(Boolean).join(" ") || copy.heroSection}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {copy.description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                {copy.heroTitleLine1}
              </span>
              <input
                value={langContent.heroTitle[0] || ""}
                onChange={(event) => updateHeroTitle(0, event.target.value)}
                className="h-11 w-full rounded-md border border-slate-200 px-4 text-sm font-semibold text-[#002D52] outline-none transition-colors focus:border-[#002D52]"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                {copy.heroTitleLine2}
              </span>
              <input
                value={langContent.heroTitle[1] || ""}
                onChange={(event) => updateHeroTitle(1, event.target.value)}
                className="h-11 w-full rounded-md border border-slate-200 px-4 text-sm font-semibold text-[#002D52] outline-none transition-colors focus:border-[#002D52]"
              />
            </label>
          </div>

          <label className="mt-4 block">
            <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
              {copy.heroBody}
            </span>
            <textarea
              value={langContent.heroBody}
              onChange={(event) => updateHeroBody(event.target.value)}
              rows={5}
              className="w-full resize-y rounded-md border border-slate-200 px-4 py-3 text-sm leading-7 text-slate-700 outline-none transition-colors focus:border-[#002D52]"
            />
          </label>
        </article>

        <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#D4AF37]">
              {copy.heroImage}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {copy.heroImageHelp}
            </p>
          </div>

          <CmsAssetUploadButton
            src={content.images.hero}
            alt="Legal hero preview"
            aspectClassName="aspect-[16/9]"
            onUploaded={updateHeroImage}
            pathPrefix="legal"
            sizes="(max-width: 1280px) 100vw, 720px"
          />
        </article>
      </section>

      <section>
        <div className="mb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#D4AF37]">
            {copy.documentsSection}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {sectionOrder.map((section) => {
          const sectionContent = content[activeLang].sections[section.key];

          return (
            <article
              key={section.key}
              className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#D4AF37]">
                  {sectionContent.title || section.fallbackTitle}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {copy.sectionDescriptions[section.key]}
                </p>
              </div>

              <div className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                    {copy.fieldLabel}
                  </span>
                  <input
                    value={sectionContent.label}
                    onChange={(event) => updateSection(section.key, "label", event.target.value)}
                    className="h-11 w-full rounded-md border border-slate-200 px-4 text-sm font-semibold text-[#002D52] outline-none transition-colors focus:border-[#002D52]"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                    {copy.fieldHeading}
                  </span>
                  <input
                    value={sectionContent.title}
                    onChange={(event) => updateSection(section.key, "title", event.target.value)}
                    className="h-11 w-full rounded-md border border-slate-200 px-4 text-sm font-semibold text-[#002D52] outline-none transition-colors focus:border-[#002D52]"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                    {copy.fieldBody}
                  </span>
                  <textarea
                    value={sectionContent.body}
                    onChange={(event) => updateSection(section.key, "body", event.target.value)}
                    rows={16}
                    className="w-full resize-y rounded-md border border-slate-200 px-4 py-3 text-sm leading-7 text-slate-700 outline-none transition-colors focus:border-[#002D52]"
                  />
                </label>
              </div>
            </article>
          );
        })}
        </div>
      </section>

      <CmsSaveToast
        status={saveStatus}
        onClear={() => setSaveStatus("idle")}
        detailedError={errorMessage}
        messages={{
          saving: copy.saving,
          success: copy.saved,
          error: copy.saveError,
        }}
      />
    </div>
  );
}
