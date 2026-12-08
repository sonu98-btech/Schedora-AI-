import type { RGB } from "@/lib/pdf/pdf-colors";

export type PdfView = "class" | "student" | "faculty" | "department" | "program" | "classroom" | "laboratory";

export type PdfSlot = { key: string; period: number; start: string; end: string; isBreak: boolean; days: number[] };

export type PdfEntry = {
  id: string;
  offeringId: string;
  eventNumber?: number;
  day: number;
  slotKey: string;
  subjectCode: string;
  subjectName: string;
  category: string;
  faculty: string;
  room: string;
  roomType: string;
};

export type PdfInfoItem = { label: string; value: string; icon: "user" | "card" | "book" | "calendar" | "room" | "lab" };

export type TimetablePdfData = {
  institutionName: string;
  institutionAddress: string;
  logoUrl: string | null;
  sessionName: string;
  academicYear: string;
  version: number;
  status: string;
  generatedAt: string;
  title: string;
  view: PdfView;
  info: PdfInfoItem[];
  days: number[];
  slots: PdfSlot[];
  entries: PdfEntry[];
  subjects: { code: string; name: string }[];
  filename: string;
};

export type DrawContext = {
  doc: import("jspdf").jsPDF;
  data: TimetablePdfData;
  left: number;
  right: number;
  width: number;
};

export type CellStyle = { fillColor?: RGB; textColor?: RGB; fontSize?: number; bold?: boolean };
