import type { jsPDF } from "jspdf";
import { colors, type RGB } from "@/lib/pdf/pdf-colors";

const dayNames = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const dayName = (day: number) => dayNames[day] || `Day ${day}`;

export function safeFilename(value: string) {
  return value.replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 90) || "Timetable";
}

export function roman(value: number) {
  const table: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let result = "";
  let remaining = value;
  for (const [amount, symbol] of table) while (remaining >= amount) { result += symbol; remaining -= amount; }
  return result || String(value);
}

export function academicYear(start: Date, end: Date) {
  const startYear = start.getFullYear();
  const endYear = end.getFullYear();
  return startYear === endYear ? `${startYear}–${startYear + 1}` : `${startYear}–${endYear}`;
}

export function setFill(doc: jsPDF, color: RGB) { doc.setFillColor(color[0], color[1], color[2]); }
export function setText(doc: jsPDF, color: RGB) { doc.setTextColor(color[0], color[1], color[2]); }
export function setDraw(doc: jsPDF, color: RGB) { doc.setDrawColor(color[0], color[1], color[2]); }

export function fitText(doc: jsPDF, text: string, maxWidth: number, size: number, style: "normal" | "bold" = "normal") {
  doc.setFont("helvetica", style);
  doc.setFontSize(size);
  const lines = doc.splitTextToSize(String(text ?? ""), maxWidth) as string[];
  return lines.slice(0, 4);
}

export function centerText(doc: jsPDF, text: string, x: number, y: number, width: number, size: number, style: "normal" | "bold" = "normal", color: RGB = colors.text) {
  doc.setFont("helvetica", style);
  doc.setFontSize(size);
  setText(doc, color);
  doc.text(String(text ?? ""), x + width / 2, y, { align: "center" });
}
