export type ReportView = "list" | "program" | "room" | "faculty";

export type ReportEntry = {
  id: string;
  day: number;
  start: string;
  end: string;
  period: number;
  subjectCode: string;
  subjectName: string;
  roomLabel: string;
  facultyNames: string[];
  programLabel: string;
};

export type ReportSource = { title: string; subtitle: string; entries: ReportEntry[] };

export type Report = {
  view: ReportView;
  title: string;
  subtitle: string;
  filename: string;
  columns: string[];
  rows: string[][];
};

export const reportViews: { view: ReportView; label: string }[] = [
  { view: "list", label: "Chronological" },
  { view: "program", label: "By program" },
  { view: "room", label: "By room" },
  { view: "faculty", label: "By faculty" },
];

const days = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const dayName = (day: number) => days[day] || `Day ${day}`;

export function slotLabel(entry: ReportEntry) {
  return `${dayName(entry.day)} · ${entry.start}–${entry.end}`;
}

function safeFilename(text: string) {
  return text.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "timetable";
}

export function buildReport(source: ReportSource, view: ReportView): Report {
  const entries = [...source.entries].sort((a, b) => a.day - b.day || a.start.localeCompare(b.start) || a.subjectCode.localeCompare(b.subjectCode));
  const filename = `${safeFilename(source.title)}-${view}.pdf`;

  if (view === "list") {
    return {
      view, title: source.title, subtitle: source.subtitle, filename,
      columns: ["Day", "Time", "Subject", "Program / class", "Room", "Teacher"],
      rows: entries.map(e => [dayName(e.day), `${e.start}–${e.end}`, `${e.subjectCode} ${e.subjectName}`, e.programLabel, e.roomLabel, e.facultyNames.join(", ") || "—"]),
    };
  }

  const slots = Array.from(new Map(entries.map(e => [`${e.day}|${e.period}|${e.start}|${e.end}`, e])).values())
    .sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));
  const columns = slots.map(e => `${dayName(e.day)}\n${e.start}–${e.end}`);

  const groupKeys = (e: ReportEntry) => {
    if (view === "room") return [e.roomLabel];
    if (view === "faculty") return e.facultyNames.length ? e.facultyNames : ["Unassigned"];
    return [e.programLabel];
  };
  const cellText = (e: ReportEntry) => {
    const detail = view === "room" ? e.programLabel : view === "faculty" ? e.roomLabel : `${e.roomLabel} · ${e.facultyNames.join(", ") || "Unassigned"}`;
    return `${e.subjectCode} ${e.subjectName}\n${detail}`;
  };

  const groups = new Map<string, Record<string, string[]>>();
  for (const e of entries) {
    const column = `${e.day}|${e.period}|${e.start}|${e.end}`;
    for (const key of groupKeys(e)) {
      const row = groups.get(key) ?? {};
      const list = row[column] ?? [];
      list.push(cellText(e));
      row[column] = list;
      groups.set(key, row);
    }
  }

  const rows = Array.from(groups.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([group, cells]) => [group, ...slots.map(e => cells[`${e.day}|${e.period}|${e.start}|${e.end}`]?.join("\n\n") || "")]);

  return {
    view, title: source.title, subtitle: source.subtitle, filename,
    columns: [view === "room" ? "Room" : view === "faculty" ? "Teacher" : "Program / class", ...columns],
    rows,
  };
}
