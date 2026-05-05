"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";

import { AdminPortal } from "@/components/admin-portal";

export type CmsSaveStatus = "idle" | "saving" | "success" | "error";

type CmsSaveToastProps = {
  status: CmsSaveStatus;
  onClear: () => void;
  messages: {
    saving: string;
    success: string;
    error: string;
  };
  detailedError?: string | null;
};

type CmsSaveToastLabels = Record<"th" | "en" | "zh", Record<Exclude<CmsSaveStatus, "idle">, string>>;

const TOAST_EXIT_MS = 440;
const TOAST_VISIBLE_MS = 3000;

export function CmsSaveToast({ status, onClear, messages, detailedError }: CmsSaveToastProps) {
  const [renderStatus, setRenderStatus] = useState<CmsSaveStatus>("idle");
  const [isVisible, setIsVisible] = useState(false);
  const [adminLang, setAdminLang] = useState<keyof CmsSaveToastLabels>(() => {
    if (typeof window === "undefined") {
      return "th";
    }

    const storedLang = localStorage.getItem("admin_lang");

    return storedLang === "en" || storedLang === "zh" ? storedLang : "th";
  });

  useEffect(() => {
    const getLang = () => {
      const storedLang = localStorage.getItem("admin_lang");

      return storedLang === "en" || storedLang === "zh" ? storedLang : "th";
    };

    const handleLangChange = () => setAdminLang(getLang());

    window.addEventListener("admin_lang_changed", handleLangChange);
    return () => window.removeEventListener("admin_lang_changed", handleLangChange);
  }, []);

  useEffect(() => {
    if (status === "idle") {
      if (renderStatus === "idle") {
        return;
      }

      const hideFrame = window.requestAnimationFrame(() => {
        setIsVisible(false);
      });

      const exitTimer = window.setTimeout(() => {
        setRenderStatus("idle");
      }, TOAST_EXIT_MS);

      return () => {
        window.cancelAnimationFrame(hideFrame);
        window.clearTimeout(exitTimer);
      };
    }

    const showFrame = window.requestAnimationFrame(() => {
      setRenderStatus(status);
      setIsVisible(true);
    });

    return () => window.cancelAnimationFrame(showFrame);
  }, [renderStatus, status]);

  useEffect(() => {
    if (status !== "success" && status !== "error") {
      return;
    }

    // Errors stay longer if they have details
    const visibleMs = status === "error" && detailedError ? 8000 : TOAST_VISIBLE_MS;

    const hideTimer = window.setTimeout(() => {
      setIsVisible(false);
    }, visibleMs);

    const clearTimer = window.setTimeout(() => {
      onClear();
    }, visibleMs + TOAST_EXIT_MS);

    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(clearTimer);
    };
  }, [onClear, status, detailedError]);

  if (renderStatus === "idle") {
    return null;
  }

  const labelsByLocale: CmsSaveToastLabels = {
    th: { saving: "กำลังบันทึก", success: "บันทึกแล้ว", error: "ข้อผิดพลาด" },
    en: { saving: "Saving", success: "Saved", error: "Error" },
    zh: { saving: "保存中", success: "已保存", error: "错误" },
  };

  const labels = labelsByLocale[adminLang as keyof CmsSaveToastLabels] || labelsByLocale.th;

  const toneByStatus = {
    saving: {
      container: "border-[#EEEEEE] bg-white text-[#171A20]",
      iconWrap: "text-[#3E6AE1]",
      icon: <Loader2 className="h-[18px] w-[18px] animate-spin" />,
      label: labels.saving,
      message: messages.saving,
    },
    success: {
      container: "border-[#EEEEEE] bg-white text-[#171A20]",
      iconWrap: "text-[#3E6AE1]",
      icon: <CheckCircle2 className="h-[18px] w-[18px]" />,
      label: labels.success,
      message: messages.success,
    },
    error: {
      container: "border-red-100 bg-white text-red-700",
      iconWrap: "text-red-500",
      icon: <AlertTriangle className="h-[18px] w-[18px]" />,
      label: labels.error,
      message: detailedError || messages.error,
    },
  } as const;

  const tone = toneByStatus[renderStatus];

  return (
    <AdminPortal>
      <div className="pointer-events-none fixed right-0 top-16 z-[9999] w-full max-w-[340px] p-4 sm:p-6 lg:p-10">
        <div
          className={`pointer-events-auto overflow-hidden rounded-md border transition-[opacity,transform,box-shadow] duration-[440ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
            tone.container
          } ${
            isVisible
              ? "translate-x-0 scale-100 opacity-100 shadow-[0_8px_22px_rgba(0,0,0,0.07)]"
              : "translate-x-5 scale-[0.98] opacity-0 shadow-[0_4px_12px_rgba(0,0,0,0.03)]"
          }`}
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-[1.05rem] p-[1.1rem]">
            <span className={`flex shrink-0 items-center justify-center ${tone.iconWrap}`}>
              {tone.icon}
            </span>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium tracking-wide text-[#171A20] break-words">
                {tone.message}
              </p>
            </div>
            <button 
              onClick={onClear}
              className="p-1 text-[#D0D1D2] transition-colors duration-300 hover:text-[#171A20]"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          {renderStatus === "saving" && (
            <div className="h-[2px] w-full bg-[#F4F4F4]">
              <div className="h-full bg-[#3E6AE1] animate-[progress_2s_ease-in-out_infinite]" style={{ width: "30%" }} />
            </div>
          )}
        </div>
      </div>
    </AdminPortal>
  );
}
