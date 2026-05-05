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
    <div className="flex w-fit rounded-[4px] border border-slate-300 bg-white p-1 shadow-sm">
      {(["th", "en", "zh"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          onClick={() => onChange(lang)}
          className={`min-w-[4rem] rounded-[2px] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] transition-all duration-330 ${
            activeLang === lang
              ? "bg-[#002D52] text-white shadow-[0_2px_6px_rgba(0,45,82,0.18)]"
              : "text-slate-500 hover:bg-slate-100 hover:text-[#002D52]"
          }`}
        >
          {localeLabels[lang]}
        </button>
      ))}
    </div>
  );
}
