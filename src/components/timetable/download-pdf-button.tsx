"use client";

import { useState } from "react";
import { PdfPreview } from "@/components/timetable/pdf-preview";

export type PdfParams = {
  timetableId: string;
  view: "class" | "student" | "faculty" | "department" | "program" | "classroom" | "laboratory";
  sectionId?: string;
  roomId?: string;
  departmentId?: string;
  programId?: string;
  facultyId?: string;
  studentId?: string;
};

function buildUrl(params: PdfParams, mode: "preview" | "download") {
  const query = new URLSearchParams({ timetableId: params.timetableId, view: params.view, mode });
  if (params.sectionId) query.set("sectionId", params.sectionId);
  if (params.roomId) query.set("roomId", params.roomId);
  if (params.departmentId) query.set("departmentId", params.departmentId);
  if (params.programId) query.set("programId", params.programId);
  if (params.facultyId) query.set("facultyId", params.facultyId);
  if (params.studentId) query.set("studentId", params.studentId);
  return `/api/timetable/export/pdf?${query}`;
}

function filenameFrom(response: Response) {
  const header = response.headers.get("Content-Disposition") || "";
  const match = /filename="([^"]+)"/.exec(header);
  return match?.[1] || "Timetable.pdf";
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DownloadPdfButton({ params, compact = false, label = "Download PDF" }: { params: PdfParams; compact?: boolean; label?: string }) {
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState("");

  async function fetchPdf(mode: "preview" | "download") {
    const response = await fetch(buildUrl(params, mode), { credentials: "same-origin" });
    if (!response.ok) {
      const body = await response.json().catch(() => ({ error: "The PDF could not be generated." }));
      throw new Error(body.error || "The PDF could not be generated.");
    }
    return { blob: await response.blob(), name: filenameFrom(response) };
  }

  async function download() {
    setBusy("download");
    setMessage("");
    try {
      const { blob, name } = await fetchPdf("download");
      saveBlob(blob, name);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not download the PDF.");
    } finally {
      setBusy("");
    }
  }

  async function share() {
    setBusy("share");
    setMessage("");
    try {
      const { blob, name } = await fetchPdf("download");
      const file = new File([blob], name, { type: "application/pdf" });
      const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
      if (nav.canShare?.({ files: [file] }) && nav.share) {
        await nav.share({ files: [file], title: "Timetable" });
        setMessage("PDF shared.");
      } else {
        saveBlob(blob, name);
        setMessage("File sharing is unavailable here, so the PDF was downloaded.");
      }
    } catch (error) {
      setMessage(error instanceof Error && error.name === "AbortError" ? "Sharing cancelled." : "Could not share the PDF.");
    } finally {
      setBusy("");
    }
  }

  async function print() {
    setBusy("print");
    setMessage("");
    try {
      const { blob } = await fetchPdf("preview");
      const url = URL.createObjectURL(blob);
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      iframe.src = url;
      iframe.onload = () => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => { iframe.remove(); URL.revokeObjectURL(url); setBusy(""); }, 1000);
      };
      document.body.append(iframe);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not open the print view.");
      setBusy("");
    }
  }

  return <>
    <div className="export-bar">
      <button className="button small" onClick={download} disabled={Boolean(busy)}>{busy === "download" ? "Preparing…" : label}</button>
      <button className="button small secondary" onClick={() => setPreview(buildUrl(params, "preview"))} disabled={Boolean(busy)}>Preview PDF</button>
      {!compact && <button className="button small secondary" onClick={print} disabled={Boolean(busy)}>{busy === "print" ? "Opening…" : "Print"}</button>}
      {!compact && <button className="button small secondary" onClick={share} disabled={Boolean(busy)}>{busy === "share" ? "Sharing…" : "Share PDF"}</button>}
      {message && <span className="muted" role="status">{message}</span>}
    </div>
    {preview && <PdfPreview url={preview} onClose={() => setPreview("")} />}
  </>;
}
