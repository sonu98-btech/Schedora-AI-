"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** Provides feedback for navigation and server-action submissions. */
export function LoadingIndicator() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(false);
  }, [pathname]);

  useEffect(() => {
    let resetTimer: ReturnType<typeof setTimeout> | undefined;

    const startLoading = () => {
      setLoading(true);
      if (resetTimer) clearTimeout(resetTimer);
      // Server actions normally complete quickly. This prevents a failed
      // request from leaving the loading screen stuck forever.
      resetTimer = setTimeout(() => setLoading(false), 15000);
    };

    const handleSubmit = (event: SubmitEvent) => {
      const form = event.target;
      if (form instanceof HTMLFormElement && form.checkValidity()) startLoading();
    };

    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;

      const url = new URL(link.href, window.location.href);
      const currentUrl = new URL(window.location.href);
      if (url.origin !== currentUrl.origin || url.href === currentUrl.href) return;
      startLoading();
    };

    document.addEventListener("submit", handleSubmit, true);
    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("submit", handleSubmit, true);
      document.removeEventListener("click", handleClick, true);
      if (resetTimer) clearTimeout(resetTimer);
    };
  }, []);

  if (!loading) return null;

  return (
    <div className="loading-overlay" role="status" aria-live="polite" aria-label="Loading">
      <div className="loading-card">
        <span className="loading-spinner" aria-hidden="true" />
        <span>Loading…</span>
      </div>
    </div>
  );
}
