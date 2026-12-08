import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { colors, legendItems, sessionColor, type RGB } from "@/lib/pdf/pdf-colors";
import { drawFooter } from "@/lib/pdf/pdf-footer";
import { drawInfoBar, drawInstitutionHeader, drawTitleBanner } from "@/lib/pdf/pdf-header";
import type { PdfEntry, TimetablePdfData } from "@/lib/pdf/pdf-types";
import { dayName, setDraw, setFill, setText } from "@/lib/pdf/pdf-utils";

function fit(doc: jsPDF, value: string, width: number) {
  const text = value.replace(/\s+/g, " ").trim();
  if (doc.getTextWidth(text) <= width) return text;
  const chars = Array.from(text);
  while (chars.length && doc.getTextWidth(`${chars.join("")}…`) > width) chars.pop();
  return chars.length ? `${chars.join("").trimEnd()}…` : "";
}

function label(doc: jsPDF, text: string, x: number, y: number, width: number, size: number, bold: boolean, color: RGB) {
  doc.setFont("helvetica", bold ? "bold" : "normal");
  doc.setFontSize(size);
  setText(doc, color);
  doc.text(fit(doc, text, width - 2), x + width / 2, y, { align: "center" });
}

function box(doc: jsPDF, x: number, y: number, w: number, h: number, color: RGB) {
  setFill(doc, color);
  setDraw(doc, colors.border);
  doc.setLineWidth(0.15);
  doc.rect(x, y, w, h, "FD");
}

function lectureLines(doc: jsPDF, entry: PdfEntry, width: number, scale: number) {
  return ([ [entry.subjectCode, 8, true], [entry.faculty, 6.8, false], [entry.room, 6.8, false] ] as const).flatMap(([text, baseSize, bold]) => {
    const size = baseSize * scale;
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    return (doc.splitTextToSize(text, Math.max(0.5, width - 2)) as string[]).map(line => ({ line, size, bold, height: size * 0.43 }));
  });
}

function drawGrid(doc: jsPDF, data: TimetablePdfData, top: number, bottom: number) {
  const slots = Array.from(new Map(data.slots.map(s => [`${s.start}|${s.end}`, s])).values());
  const timeForKey = new Map(data.slots.map(s => [s.key, `${s.start}|${s.end}`]));
  const times = slots.map(s => `${s.start}|${s.end}`);
  const width = 251 / Math.max(1, slots.length);
  const entries = data.days.map(day => times.map(time => data.entries.filter(e => e.day === day && timeForKey.get(e.slotKey) === time)));
  const available = bottom - top - 9;
  const lineHeight = (lines: ReturnType<typeof lectureLines>) => lines.reduce((sum, line) => sum + line.height, 0);
  const heightsAt = (scale: number) => entries.map(row => Math.max(9 * scale, ...row.map(list => list.reduce((sum, entry) => sum + 1.4 * scale + lineHeight(lectureLines(doc, entry, width, scale)), 0))));
  let scale = 1;
  let heights = heightsAt(scale);
  while (heights.reduce((a, b) => a + b, 0) > available) {
    scale *= 0.94;
    heights = heightsAt(scale);
  }
  const extra = Math.max(0, available - heights.reduce((a, b) => a + b, 0)) / Math.max(1, heights.length);
  heights = heights.map(height => height + extra);
  const breaks = data.days.map((day, row) => times.map((time, col) => !entries[row][col].length && data.slots.some(s => s.isBreak && s.days.includes(day) && timeForKey.get(s.key) === time)));
  const shared = times.map((_, col) => breaks.length > 0 && breaks.every(row => row[col]));
  box(doc, 12, top, 22, 9, colors.navy);
  label(doc, "Day", 12, top + 5.7, 22, 8, true, colors.white);
  slots.forEach((slot, col) => {
    const x = 34 + col * width;
    box(doc, x, top, width, 9, colors.navy);
    label(doc, slot.start, x, top + 3.8, width, 8, true, colors.white);
    label(doc, slot.end, x, top + 7.2, width, 8, true, colors.white);
  });
  data.days.forEach((day, row) => {
    const height = heights[row];
    const y = top + 9 + heights.slice(0, row).reduce((a, b) => a + b, 0);
    box(doc, 12, y, 22, height, colors.dayBlue);
    label(doc, dayName(day), 12, y + height / 2 + 1, 22, 8, true, colors.navy);
    for (let col = 0; col < slots.length; col++) {
      const x = 34 + col * width;
      const list = entries[row][col];
      if (breaks[row][col]) {
        if (shared[col] && row !== 0) continue;
        const h = shared[col] ? available : height;
        box(doc, x, y, width, h, colors.lunch);
        label(doc, "LUNCH BREAK", x, y + h / 2 + 1, width, 7, true, colors.navy);
        continue;
      }
      const first = list[0];
      const block = (event: typeof first) => event.eventNumber != null && event.eventNumber >= 100 ? Math.floor(event.eventNumber / 100) : null;
      let span = 1;
      while (first && list.length === 1 && block(first) !== null && col + span < slots.length) {
        const next = entries[row][col + span];
        if (next.length !== 1 || next[0].offeringId !== first.offeringId || block(next[0]) !== block(first) || next[0].room !== first.room || slots[col + span - 1].end !== slots[col + span].start) break;
        span++;
      }
      const w = width * span;
      if (!list.length) box(doc, x, y, w, height, colors.free);
      const blocks = list.map(entry => lectureLines(doc, entry, w, scale));
      const padding = list.length ? (height - blocks.reduce((sum, lines) => sum + lineHeight(lines), 0)) / list.length : 0;
      let cellY = y;
      list.forEach((entry, index) => {
        const lines = blocks[index];
        const h = lineHeight(lines) + padding;
        box(doc, x, cellY, w, h, sessionColor(entry.category, entry.roomType));
        let cursor = cellY + padding / 2;
        for (const line of lines) {
          doc.setFont("helvetica", line.bold ? "bold" : "normal");
          doc.setFontSize(line.size);
          setText(doc, line.bold ? colors.navy : colors.secondary);
          doc.text(line.line, x + w / 2, cursor + line.height * 0.77, { align: "center" });
          cursor += line.height;
        }
        cellY += h;
      });
      col += span - 1;
    }
  });
  return bottom;
}

export async function generateTimetablePdf(data: TimetablePdfData): Promise<Uint8Array> {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
  const header = await drawInstitutionHeader(doc, data.institutionName, data.institutionAddress, data.logoUrl);
  const title = drawTitleBanner(doc, data.title, header);
  const top = drawInfoBar(doc, data.info, title + 1.8) + 4;
  const subjects = data.subjects.map(s => `${s.code} — ${s.name}`);
  const columns = subjects.length > 24 ? 4 : 3;
  const maxRows = 10;
  const capacity = columns * maxRows;
  if (subjects.length > capacity) subjects.splice(capacity - 1, subjects.length, `+${subjects.length - capacity + 1} more subjects`);
  const rows = Array.from({ length: Math.ceil(subjects.length / columns) }, (_, i) => Array.from({ length: columns }, (_, j) => subjects[i * columns + j] ?? ""));
  // Reserve enough vertical space for the two-row legend below the subject
  // details table so it cannot collide with either section or the footer.
  const gridEnd = drawGrid(doc, data, top, 169 - rows.length * 4);
  const legendTop = gridEnd + 3;
  autoTable(doc, {
    startY: legendTop,
    margin: { left: 12, right: 12, bottom: 16 },
    head: [[{ content: "SUBJECT CODES & DETAILS", colSpan: columns }]],
    body: rows,
    theme: "grid",
    styles: { fontSize: 7, cellPadding: 0.6, minCellHeight: 4, overflow: "ellipsize", fillColor: colors.lightBlue, lineColor: colors.border, lineWidth: 0.12 },
    headStyles: { fillColor: colors.navy, textColor: colors.white, minCellHeight: 6 },
    columnStyles: Object.fromEntries(Array.from({ length: columns }, (_, i) => [i, { cellWidth: 273 / columns }])),
  });
  // Keep the legend readable: the old single-line layout squeezed seven
  // labels into the page width and made the meanings hard to distinguish.
  // jspdf-autotable adds this property at runtime, but its declaration is
  // not exposed on jsPDF by every installed type version.
  const subjectTableEnd = (doc as jsPDF & { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY || legendTop;
  const keyY = subjectTableEnd + 3;
  setText(doc, colors.navy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text("COLOR LEGEND · CELL TYPE", 12, keyY - 0.4);
  legendItems.forEach((item, i) => {
    const column = i % 4;
    const row = Math.floor(i / 4);
    const x = 12 + column * 68;
    const y = keyY + row * 7;
    box(doc, x, y, 7, 4, item.color);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    setText(doc, colors.secondary);
    doc.text(fit(doc, item.label, 56), x + 9, y + 3);
  });
  drawFooter(doc, data, 1, 1, 196);
  return new Uint8Array(doc.output("arraybuffer"));
}
