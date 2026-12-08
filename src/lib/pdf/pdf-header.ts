import type { jsPDF } from "jspdf";
import { colors, type RGB } from "@/lib/pdf/pdf-colors";
import type { PdfInfoItem } from "@/lib/pdf/pdf-types";
import { fitText, setDraw, setFill, setText } from "@/lib/pdf/pdf-utils";

function ellipse(doc: jsPDF, x: number, y: number, rx: number, ry: number, color: RGB) {
  setFill(doc, color);
  doc.ellipse(x, y, rx, ry, "F");
}

export function drawWaves(doc: jsPDF, corner: "top" | "bottom") {
  if (corner === "top") {
    ellipse(doc, 300, 1, 68, 22, colors.lightBlue);
    ellipse(doc, 302, -1, 54, 16, colors.dayBlue);
    ellipse(doc, 305, -3, 38, 10, [176, 210, 240]);
    ellipse(doc, 308, -5, 22, 6, colors.blue);
  } else {
    ellipse(doc, 306, 217, 46, 14, colors.lightBlue);
    ellipse(doc, 308, 219, 32, 9, colors.dayBlue);
    ellipse(doc, 310, 221, 20, 5, colors.blue);
  }
}

function drawPlaceholder(doc: jsPDF, x: number, y: number, size: number) {
  setFill(doc, colors.navy);
  doc.roundedRect(x, y, size, size, 2.5, 2.5, "F");
  setText(doc, colors.white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("T", x + size / 2, y + size / 2 + 6, { align: "center" });
  setText(doc, colors.blue);
  doc.setFontSize(5.5);
  doc.text("LOGO", x + size / 2, y + size - 2, { align: "center" });
}

async function addLogo(doc: jsPDF, url: string | null, x: number, y: number, size: number) {
  if (url) {
    try {
      let base64 = "";
      let format: "PNG" | "JPEG" | null = null;
      if (url.startsWith("data:image/")) {
        const [header, payload] = url.split(",");
        base64 = payload;
        format = header.includes("jpeg") || header.includes("jpg") ? "JPEG" : "PNG";
      } else if (/^https?:\/\//.test(url)) {
        const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
        if (response.ok) {
          const bytes = new Uint8Array(await response.arrayBuffer());
          let binary = "";
          for (const byte of bytes) binary += String.fromCharCode(byte);
          base64 = Buffer.from(binary).toString("base64");
          format = bytes[0] === 0xff && bytes[1] === 0xd8 ? "JPEG" : bytes[0] === 0x89 && bytes[1] === 0x50 ? "PNG" : null;
        }
      }
      if (base64 && format) {
        doc.addImage(base64, format, x, y, size, size);
        return;
      }
    } catch {
      return drawPlaceholder(doc, x, y, size);
    }
  }
  drawPlaceholder(doc, x, y, size);
}

export async function drawInstitutionHeader(doc: jsPDF, name: string, address: string, logoUrl: string | null) {
  drawWaves(doc, "top");
  await addLogo(doc, logoUrl, 14, 10, 18);
  setDraw(doc, colors.blue);
  doc.setLineWidth(0.5);
  doc.line(36, 10, 36, 28);
  setText(doc, colors.navy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(name.length > 34 ? 18 : 22);
  const nameLines = fitText(doc, name, 160, name.length > 34 ? 18 : 22, "bold");
  doc.text(nameLines, 40, 17);
  setText(doc, colors.blue);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const addressLines = fitText(doc, address, 155, 10);
  doc.text(addressLines, 40, 25);
  return 34;
}

function drawIcon(doc: jsPDF, icon: PdfInfoItem["icon"], x: number, y: number) {
  setDraw(doc, colors.blue);
  setFill(doc, colors.blue);
  doc.setLineWidth(0.35);
  if (icon === "user") {
    doc.circle(x + 1.4, y + 0.9, 0.9, "F");
    doc.roundedRect(x, y + 2.2, 2.8, 2.1, 0.7, 0.7, "F");
  } else if (icon === "card") {
    doc.roundedRect(x, y + 0.3, 3, 2.3, 0.4, 0.4, "S");
    doc.line(x + 0.5, y + 1.5, x + 2.5, y + 1.5);
  } else if (icon === "book") {
    doc.roundedRect(x, y + 0.3, 3, 2.4, 0.3, 0.3, "S");
    doc.line(x + 1.4, y + 0.3, x + 1.4, y + 2.7);
  } else if (icon === "calendar") {
    doc.roundedRect(x, y + 0.6, 3, 2.2, 0.3, 0.3, "S");
    doc.line(x + 0.7, y + 0.6, x + 0.7, y + 0.1);
    doc.line(x + 2.3, y + 0.6, x + 2.3, y + 0.1);
    doc.line(x, y + 1.4, x + 3, y + 1.4);
  } else if (icon === "room") {
    doc.roundedRect(x, y + 0.2, 3, 2.7, 0.2, 0.2, "S");
    doc.roundedRect(x + 0.4, y + 1.1, 1.3, 1.8, 0.1, 0.1, "F");
  } else {
    doc.line(x + 1.5, y, x + 1.5, y + 1);
    doc.line(x + 0.4, y + 1, x + 2.6, y + 1);
    doc.line(x + 2.2, y + 1, x + 3, y + 2.8);
    doc.line(x + 0.2, y + 2.8, x + 3, y + 2.8);
  }
}

export function drawTitleBanner(doc: jsPDF, title: string, top: number) {
  const label = title.toUpperCase();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  const textWidth = doc.getTextWidth(label);
  const width = Math.min(160, Math.max(68, textWidth + 22));
  const x = (297 - width) / 2;
  const y = top;
  const height = 11.5;
  setDraw(doc, colors.blue);
  doc.setLineWidth(0.45);
  doc.line(12, y + height / 2, x - 4, y + height / 2);
  doc.line(x + width + 4, y + height / 2, 285, y + height / 2);
  setFill(doc, colors.navy);
  doc.roundedRect(x, y, width, height, 3, 3, "F");
  setDraw(doc, colors.white);
  doc.setLineWidth(0.35);
  const iconX = x + (width - textWidth - 8) / 2;
  doc.roundedRect(iconX, y + 3.4, 4.2, 4.2, 0.5, 0.5, "S");
  doc.line(iconX + 0.9, y + 3.4, iconX + 0.9, y + 4.2);
  doc.line(iconX + 3.3, y + 3.4, iconX + 3.3, y + 4.2);
  doc.line(iconX, y + 5.1, iconX + 4.2, y + 5.1);
  setText(doc, colors.white);
  doc.text(label, iconX + 7, y + 7.6);
  return y + height;
}

export function drawInfoBar(doc: jsPDF, items: PdfInfoItem[], top: number) {
  const x = 12;
  const width = 273;
  const height = items.length > 4 ? 18 : 15;
  const y = top;
  setFill(doc, colors.lightBlue);
  setDraw(doc, colors.blue);
  doc.setLineWidth(0.3);
  doc.roundedRect(x, y, width, height, 2.5, 2.5, "FD");
  const columnWidth = width / items.length;
  items.forEach((item, index) => {
    const left = x + index * columnWidth;
    if (index > 0) {
      setDraw(doc, colors.blue);
      doc.setLineWidth(0.25);
      doc.line(left, y + 2, left, y + height - 2);
    }
    drawIcon(doc, item.icon, left + 3.5, y + 3.2);
    setText(doc, colors.blue);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.text(item.label.toUpperCase(), left + 9, y + 5.2, { maxWidth: columnWidth - 12 });
    const lines = fitText(doc, item.value, columnWidth - 12, 10, "bold");
    setText(doc, colors.navy);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(lines.slice(0, 2), left + 9, y + 10.2);
  });
  return y + height;
}
