"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { type Locale } from "@/lib/locale";

const HighlightModal = dynamic(
  () => import("./highlight-modal").then((m) => m.HighlightModal),
  { ssr: false }
);

type OverviewHighlightsClientProps = {
  locale: Locale;
  overviewDetails?: Array<{
    id: string;
    title: string;
    description: string;
    points: string[];
    icon?: string;
    image: string;
  }>;
};

const highlightIds = ["sourcing", "logistics", "market"];

export function OverviewHighlightsClient({ locale, overviewDetails }: OverviewHighlightsClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedHighlightId, setSelectedHighlightId] = useState<string | null>(null);

  const pillars = overviewDetails || [];

  const handleHighlightClick = (id: string) => {
    setSelectedHighlightId(id);
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 stagger-container">
        {pillars.map((item, index) => (
          <button
            key={item.id || index}
            onClick={() => handleHighlightClick(item.id || highlightIds[index] || highlightIds[0])}
            className="group text-left block rounded-3xl border border-[var(--brand-border)] bg-white p-6 sm:p-8 transition-all duration-700 hover:shadow-[0_32px_64px_-16px_rgba(0,37,72,0.14)] hover:border-[#95bb72] hover:-translate-y-3 active:scale-[0.96] reveal-on-scroll"
            style={{ transitionDelay: `${index * 150}ms` }}
          >
            <span className="mb-4 sm:mb-6 block h-1.5 w-14 rounded-full bg-[#95bb72] transition-all duration-700 group-hover:w-full" />
            <p className="font-[family-name:var(--font-montserrat)] text-base sm:text-lg font-bold leading-tight text-[var(--brand-primary)] transition-colors duration-300">
              {item.title}
            </p>
            <div className="mt-4 sm:mt-5 flex items-center gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-slate-400 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-hover:text-[#95bb72] transition-all duration-500 ease-out">
              {locale === "th" ? "ดูรายละเอียด" : locale === "zh" ? "查看详情" : "Watch Detail"}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-300 group-hover:translate-x-1.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </div>
          </button>
        ))}
      </div>

      {/* Modal: loaded only after user interaction */}
      <HighlightModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        highlightId={selectedHighlightId}
        locale={locale}
        details={overviewDetails}
      />
    </>
  );
}
