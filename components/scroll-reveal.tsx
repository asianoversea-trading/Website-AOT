"use client";

import { useEffect } from "react";

export function ScrollReveal() {
  useEffect(() => {
    let isDisposed = false;
    let settleTimer: ReturnType<typeof setTimeout> | null = null;
    let observer: IntersectionObserver | null = null;
    let mutationObserver: MutationObserver | null = null;

    const observerOptions = {
      root: null,
      rootMargin: "0px",
      threshold: 0.1,
    };

    const handleReveal = (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active-reveal");
          observer.unobserve(entry.target);
        }
      });
    };

    const startObserver = () => {
      if (isDisposed) return;

      observer = new IntersectionObserver(handleReveal, observerOptions);

      const elements = document.querySelectorAll(".reveal-on-scroll");
      elements.forEach((el) => observer?.observe(el));

      mutationObserver = new MutationObserver(() => {
        const newElements = document.querySelectorAll(".reveal-on-scroll:not(.active-reveal)");
        newElements.forEach((el) => observer?.observe(el));
      });

      mutationObserver.observe(document.body, { childList: true, subtree: true });
    };

    const scheduleStart = () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          settleTimer = setTimeout(startObserver, 250);
        });
      });
    };

    if (document.readyState === "complete") {
      scheduleStart();
    } else {
      window.addEventListener("load", scheduleStart, { once: true });
    }

    return () => {
      isDisposed = true;
      window.removeEventListener("load", scheduleStart);
      observer?.disconnect();
      mutationObserver?.disconnect();
      if (settleTimer) clearTimeout(settleTimer);
    };
  }, []);

  return null;
}

