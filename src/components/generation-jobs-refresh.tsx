"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

export function GenerationJobsRefresh({ active, children }: { active: boolean; children: ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    if (!active) return;
    const interval = window.setInterval(() => router.refresh(), 3000);
    return () => window.clearInterval(interval);
  }, [active, router]);

  return children;
}
