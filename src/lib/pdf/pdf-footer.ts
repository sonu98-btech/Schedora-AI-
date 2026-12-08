import type { jsPDF } from "jspdf";
import { colors } from "@/lib/pdf/pdf-colors";
import { drawWaves } from "@/lib/pdf/pdf-header";
import { setDraw, setText } from "@/lib/pdf/pdf-utils";
import type { TimetablePdfData } from "@/lib/pdf/pdf-types";

export function drawFooter(doc: jsPDF, data: TimetablePdfData, page: number, totalPages: number, top: number) {
  drawWaves(doc, "bottom");
  setDraw(doc, colors.blue);
  doc.setLineWidth(0.4);
  doc.line(12, top, 285, top);
  setText(doc, colors.secondary);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.text(`Generated on: ${data.generatedAt}`, 12, top + 5.5);
  doc.text(data.status === "PUBLISHED" ? "Published timetable" : "DRAFT — not yet published", 285, top + 5.5, { align: "right" });
}
