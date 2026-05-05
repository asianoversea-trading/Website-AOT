"use client";

import { Loader2, Save } from "lucide-react";
import { AdminPortal } from "./admin-portal";

type CmsSaveButtonProps = {
  onClick: () => void;
  label: string;
  saving?: boolean;
  disabled?: boolean;
  title?: string;
  className?: string;
};

export function CmsSaveButton({
  onClick,
  label,
  saving = false,
  disabled = false,
  title,
  className = "",
}: CmsSaveButtonProps) {
  return (
    <AdminPortal>
      <div className={`fixed bottom-[108px] right-8 z-[10001] sm:bottom-[124px] sm:right-10 ${className}`}>
        <button
          type="button"
          onClick={onClick}
          disabled={disabled || saving}
          title={title ?? label}
          className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#002D52] text-white shadow-[0_8px_32px_rgba(0,45,82,0.35)] transition-all duration-500 hover:-translate-y-1 hover:bg-[#003d70] hover:shadow-[0_12px_40px_rgba(0,45,82,0.45)] disabled:cursor-not-allowed disabled:opacity-70 active:scale-95"
        >
          {saving ? (
            <Loader2 className="h-7 w-7 animate-spin" />
          ) : (
            <Save className="h-7 w-7 transition-transform duration-300 group-hover:scale-110" />
          )}
          
          {/* Label Tooltip */}
          <span className="absolute right-full mr-5 whitespace-nowrap rounded-xl bg-slate-900/95 px-4 py-2 text-xs font-bold text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100 group-hover:-translate-x-1 shadow-xl">
            {saving ? `${label}...` : label}
          </span>
        </button>
      </div>
    </AdminPortal>
  );
}
