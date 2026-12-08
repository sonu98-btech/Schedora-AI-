import type { ReportEntry, ReportSource } from "@/lib/timetable-report";

type AcademicGroup = { name: string; semesterNumber: number; program: { name: string; code: string } };

export type SourceEntry = {
  id: string;
  slot: { day: number; start: string; end: string; period: number };
  room: { building: string; number: string };
  offering: {
    subject: { code: string; name: string };
    allocations: { faculty: { user: { name: string } } }[];
    section?: AcademicGroup | null;
    department?: { name: string; code: string };
    enrollments?: { student: { section: AcademicGroup } }[];
  };
};

function groupLabel(group?: AcademicGroup | null) {
  if (!group) return "";
  return `${group.program.name} · Sem ${group.semesterNumber} · ${group.name}`;
}

export function toReportSource(title: string, subtitle: string, entries: SourceEntry[]): ReportSource {
  const reportEntries: ReportEntry[] = entries.map(e => {
    const group = e.offering.section || e.offering.enrollments?.[0]?.student.section || null;
    return {
      id: e.id,
      day: e.slot.day,
      start: e.slot.start,
      end: e.slot.end,
      period: e.slot.period,
      subjectCode: e.offering.subject.code,
      subjectName: e.offering.subject.name,
      roomLabel: `${e.room.building} / ${e.room.number}`,
      facultyNames: e.offering.allocations.map(a => a.faculty.user.name),
      programLabel: groupLabel(group) || e.offering.department?.name || "Institution wide",
    };
  });
  return { title, subtitle, entries: reportEntries };
}
