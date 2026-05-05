"use client";

import { useEffect, useState, useRef } from "react";
import { ChevronUp } from "lucide-react";
import { AdminPortal } from "./admin-portal";

export function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const activeContainerRef = useRef<HTMLElement | Window | null>(null);

  useEffect(() => {
    const handleScrollCapture = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement || target === document)) return;

      const scrollTop = target === document 
        ? (window.pageYOffset || document.documentElement.scrollTop)
        : (target as HTMLElement).scrollTop;

      // Update the active container so we know what to scroll back up
      activeContainerRef.current = target === document ? window : (target as HTMLElement);

      if (scrollTop > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    // Use capture phase (true) to catch scroll events from ANY element (divs, window, etc.)
    window.addEventListener("scroll", handleScrollCapture, true);
    
    return () => {
      window.removeEventListener("scroll", handleScrollCapture, true);
    };
  }, []);

  const scrollToTop = () => {
    const target = activeContainerRef.current || window;
    
    if (target === window) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (target instanceof HTMLElement) {
      target.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <AdminPortal>
      <button
        onClick={scrollToTop}
        className={`fixed bottom-8 right-8 z-[10000] flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-[0_8px_32px_rgba(0,0,0,0.12)] ring-1 ring-slate-200 transition-all duration-500 hover:-translate-y-1 hover:bg-slate-50 hover:shadow-[0_12px_40px_rgba(0,0,0,0.18)] active:scale-95 sm:bottom-10 sm:right-10 ${
          isVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-10 opacity-0"
        }`}
        aria-label="Back to top"
      >
        <ChevronUp className="h-7 w-7 text-[#002D52]" />
      </button>
    </AdminPortal>
  );
}
