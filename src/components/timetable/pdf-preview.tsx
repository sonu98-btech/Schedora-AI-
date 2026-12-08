"use client";

import { useEffect } from "react";

export function PdfPreview({ url, onClose }: { url: string; onClose: () => void }) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return <div className="pdf-modal" role="dialog" aria-modal="true" aria-label="Timetable PDF preview">
    <div className="pdf-modal-head"><strong>Timetable preview</strong><button className="plain" onClick={onClose}>Close</button></div>
    <iframe className="pdf-frame" src={url} title="Timetable PDF preview" />
  </div>;
}
