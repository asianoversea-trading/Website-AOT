"use client";

type CmsLocale = "th" | "en" | "zh";

const localeLabels: Record<CmsLocale, string> = {
  th: "TH",
  en: "EN",
  zh: "CH",
};

type CmsLanguageTabsProps = {
  activeLang: CmsLocale;
  onChange: (lang: CmsLocale) => void;
};

export function CmsLanguageTabs({
  activeLang,
  onChange,
}: CmsLanguageTabsProps) {
  return (
    <div className="flex w-fit rounded-[2rem] border border-[#b7c8dd] bg-white p-2 shadow-sm ring-4 ring-slate-50">
      {(["th", "en", "zh"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          onClick={() => onChange(lang)}
          className={`min-w-[5.5rem] rounded-[1.5rem] px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.22em] transition-all sm:min-w-[6.5rem] sm:px-8 sm:py-3 sm:text-sm ${
            activeLang === lang
              ? "bg-[#002548] text-white shadow-lg"
              : "text-[#2c4c70] hover:bg-slate-50 hover:text-[#002548]"
          }`}
        >
          {localeLabels[lang]}
        </button>
      ))}
    </div>
  );
}
