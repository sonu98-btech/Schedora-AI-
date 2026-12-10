import { prisma } from "@/lib/prisma";
import type { Role } from "@prisma/client";
import type { PdfEntry, PdfInfoItem, PdfSlot, PdfView, TimetablePdfData } from "@/lib/pdf/pdf-types";
import { academicYear, dayName, roman, safeFilename } from "@/lib/pdf/pdf-utils";

export type PdfUser = { id: string; role: Role; institutionId: string; departmentId: string | null; name: string; sessionVersion: number };

export type PdfRequest = {
  timetableId: string;
  view: PdfView;
  sectionId?: string;
  roomId?: string;
  departmentId?: string;
  facultyId?: string;
  programId?: string;
  studentId?: string;
};

export class PdfError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

const viewTitles: Record<PdfView, string> = {
  class: "Class Timetable",
  student: "Student Timetable",
  faculty: "Faculty Timetable",
  department: "Department Timetable",
  program: "Program Timetable",
  classroom: "Classroom Timetable",
  laboratory: "Laboratory Timetable",
};

function slotKey(slot: { start: string; end: string; isBreak: boolean }) {
  return `${slot.start}|${slot.end}|${slot.isBreak}`;
}

function facultyLabel(names: string[]) {
  if (!names.length) return "Unassigned";
  return names.map(name => /^(prof|dr|mr|mrs|ms|sh)\.?\s/i.test(name) ? name : `Prof. ${name}`).join(", ");
}

function roomLabel(room: { building: string; number: string }) {
  return room.building && room.building !== "Main" ? `${room.building} / ${room.number}` : /^\d+$/.test(room.number) ? `Room ${room.number}` : room.number;
}

export async function getTimetablePdfData(request: PdfRequest, user: PdfUser): Promise<TimetablePdfData> {
  const timetable = await prisma.timetable.findFirst({
    where: { id: request.timetableId, session: { institutionId: user.institutionId } },
    include: {
      session: true,
      entries: {
        include: {
          slot: true,
          room: true,
          offering: {
            include: {
              subject: true,
              department: true,
              section: { include: { program: true } },
              allocations: { include: { faculty: { include: { user: true } } } },
              enrollments: { where: { status: "CONFIRMED" }, include: { student: { include: { user: { select: { id: true, name: true } }, section: { include: { program: true } } } } } },
            },
          },
        },
      },
    },
  });

  if (!timetable) throw new PdfError("Timetable not found.", 404);
  if (timetable.status !== "PUBLISHED" && user.role !== "ADMIN") throw new PdfError("Only administrators can export drafts.", 403);

  const institution = await prisma.institution.findUniqueOrThrow({ where: { id: user.institutionId } });
  const student = user.role === "STUDENT" ? await prisma.student.findFirst({ where: { userId: user.id }, include: { user: true, section: { include: { program: true } } } }) : null;
  const faculty = user.role === "FACULTY" ? await prisma.faculty.findFirst({ where: { userId: user.id }, include: { user: true, department: true } }) : null;

  let section = request.sectionId ? await prisma.section.findFirst({ where: { id: request.sectionId, program: { department: { institutionId: user.institutionId } } }, include: { program: true } }) : null;
  let room = request.roomId ? await prisma.room.findFirst({ where: { id: request.roomId, institutionId: user.institutionId } }) : null;
  const department = request.departmentId ? await prisma.department.findFirst({ where: { id: request.departmentId, institutionId: user.institutionId } }) : user.departmentId ? await prisma.department.findFirst({ where: { id: user.departmentId, institutionId: user.institutionId } }) : null;
  const program = request.programId ? await prisma.program.findFirst({ where: { id: request.programId, department: { institutionId: user.institutionId } }, include: { department: true } }) : null;
  const targetFaculty = request.facultyId ? await prisma.faculty.findFirst({ where: { id: request.facultyId, user: { institutionId: user.institutionId } }, include: { user: true, department: true } }) : faculty;
  const targetStudent = request.studentId ? await prisma.student.findFirst({ where: { id: request.studentId, user: { institutionId: user.institutionId } }, include: { user: true, section: { include: { program: true } } } }) : student;

  if (user.role === "HOD" && request.departmentId && department?.id !== user.departmentId) throw new PdfError("You can only export your own department.", 403);
  if (user.role === "HOD" && program && program.departmentId !== user.departmentId) throw new PdfError("You can only export your own department.", 403);
  if (user.role === "FACULTY" && request.facultyId && request.facultyId !== faculty?.id) throw new PdfError("You can only export your own teaching schedule.", 403);
  if (user.role === "STUDENT" && request.studentId && request.studentId !== student?.id) throw new PdfError("You can only export your own timetable.", 403);
  if (request.view === "student" && !targetStudent) throw new PdfError("Student profile not found.", 404);
  if (request.view === "faculty" && !targetFaculty) throw new PdfError("Faculty profile not found.", 404);

  let entries = timetable.entries;
  if (request.view === "class") {
    if (!section) throw new PdfError("Select a class to export.", 400);
    if (user.role === "STUDENT" && student?.sectionId !== section.id) throw new PdfError("You can only export your own class.", 403);
    if (user.role === "HOD" && section.program.departmentId !== user.departmentId) throw new PdfError("You can only export your own department.", 403);
    entries = entries.filter(e => e.offering.sectionId === section!.id);
  } else if (request.view === "student" && targetStudent) {
    entries = entries.filter(e => e.offering.enrollments.some(enrollment => enrollment.student.user.id === targetStudent.user.id));
    section = targetStudent.section;
  } else if (request.view === "faculty" && targetFaculty) {
    entries = entries.filter(e => e.offering.allocations.some(allocation => allocation.facultyId === targetFaculty!.id));
  } else if (request.view === "department") {
    if (!department) throw new PdfError("Select a department to export.", 400);
    entries = entries.filter(e => e.offering.departmentId === department!.id);
  } else if (request.view === "program") {
    if (!program) throw new PdfError("Select a program to export.", 400);
    if (section && section.programId !== program.id) throw new PdfError("The selected section does not belong to this program.", 400);
    if (user.role === "HOD" && section && section.program.departmentId !== user.departmentId) throw new PdfError("You can only export your own department.", 403);
    entries = entries.filter(e => {
      const belongsToProgram = e.offering.section?.programId === program!.id || e.offering.enrollments.some(enrollment => enrollment.student.section.programId === program!.id);
      return belongsToProgram && (!section || e.offering.sectionId === section.id || e.offering.enrollments.some(enrollment => enrollment.student.sectionId === section!.id));
    });
  } else if (request.view === "classroom") {
    if (!room) throw new PdfError("Select a classroom to export.", 400);
    entries = entries.filter(e => e.roomId === room!.id);
  } else if (request.view === "laboratory") {
    entries = entries.filter(e => e.room.type === "LABORATORY" || e.offering.subject.category.toUpperCase().includes("LAB") || e.offering.subject.category.toUpperCase().includes("PRACTICAL"));
  }

  if (!entries.length) throw new PdfError("No classes found for this selection.", 404);

  const configuredSlots = await prisma.timeSlot.findMany({ where: { sessionId: timetable.sessionId }, include: { section: { select: { id: true, programId: true } } }, orderBy: [{ period: "asc" }, { start: "asc" }] });
  const allSlots = configuredSlots.length
    ? configuredSlots.filter(slot => {
      // Shared slots are always part of the PDF. Section-specific teaching
      // slots are not, but section-specific lunch slots must be included so
      // every program view displays its lunch column.
      if (!slot.sectionId) return true;
      if (!slot.isBreak) return false;
      if (request.view === "class" || request.view === "student") return slot.sectionId === section?.id;
      if (request.view === "program" && program) return slot.section?.programId === program.id && (!section || slot.sectionId === section.id);
      return true;
    })
    : entries.map(e => e.slot);
  const uniqueSlots = new Map<string, PdfSlot>();
  for (const slot of allSlots) {
    const key = slotKey(slot);
    const existing = uniqueSlots.get(key);
    if (existing) {
      if (!existing.days.includes(slot.day)) existing.days.push(slot.day);
    } else {
      uniqueSlots.set(key, { key, period: slot.period, start: slot.start, end: slot.end, isBreak: slot.isBreak, days: [slot.day] });
    }
  }
  const slots = Array.from(uniqueSlots.values()).sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));
  const days = Array.from(new Set(allSlots.map(s => s.day))).sort((a, b) => a - b);

  const pdfEntries: PdfEntry[] = entries.map(e => ({
    id: e.id,
    offeringId: e.offeringId,
    eventNumber: e.eventNumber,
    day: e.slot.day,
    slotKey: slotKey(e.slot),
    subjectCode: e.offering.subject.code,
    subjectName: e.offering.subject.name,
    category: e.offering.subject.category,
    faculty: facultyLabel(e.offering.allocations.map(a => a.faculty.user.name)),
    room: roomLabel(e.room),
    roomType: e.room.type,
  }));

  const subjects = Array.from(new Map(pdfEntries.map(e => [e.subjectCode, { code: e.subjectCode, name: e.subjectName }])).values()).sort((a, b) => a.code.localeCompare(b.code));
  const session = timetable.session;
  const academic = academicYear(session.startDate, session.endDate);
  const info: PdfInfoItem[] = [];

  if (request.view === "class" && section) {
    info.push({ label: "Class", value: `${section.program.name} — Semester ${roman(section.semesterNumber)}`, icon: "book" });
    info.push({ label: "Section", value: section.name, icon: "user" });
    info.push({ label: "Academic Year", value: academic, icon: "calendar" });
    info.push({ label: "Version", value: `Version ${timetable.version}`, icon: "card" });
  } else if (request.view === "student" && targetStudent) {
    info.push({ label: "Student Name", value: targetStudent.user.name, icon: "user" });
    info.push({ label: "Roll Number", value: targetStudent.rollNumber, icon: "card" });
    info.push({ label: "Program & Semester", value: `${targetStudent.section.program.name} · Sem ${roman(targetStudent.section.semesterNumber)}`, icon: "book" });
    info.push({ label: "Section", value: targetStudent.section.name, icon: "room" });
  } else if (request.view === "faculty" && targetFaculty) {
    info.push({ label: "Faculty Name", value: targetFaculty.user.name, icon: "user" });
    info.push({ label: "Employee ID", value: targetFaculty.employeeId, icon: "card" });
    info.push({ label: "Department", value: targetFaculty.department.name, icon: "book" });
    info.push({ label: "Academic Session", value: session.name, icon: "calendar" });
  } else if (request.view === "department") {
    info.push({ label: "Department", value: department?.name || "Institution", icon: "book" });
    info.push({ label: "Program", value: section?.program.name || "All programs", icon: "user" });
    info.push({ label: "Academic Session", value: session.name, icon: "calendar" });
    info.push({ label: "Working Days", value: days.map(dayName).join(", "), icon: "card" });
  } else if (request.view === "program" && program) {
    info.push({ label: "Program", value: program.name, icon: "book" });
    info.push({ label: "Program Code", value: program.code, icon: "card" });
    info.push({ label: "Department", value: program.department.name, icon: "user" });
    info.push({ label: "Academic Session", value: session.name, icon: "calendar" });
  } else if (request.view === "classroom" && room) {
    info.push({ label: "Classroom", value: roomLabel(room), icon: "room" });
    info.push({ label: "Building", value: room.building, icon: "card" });
    info.push({ label: "Capacity", value: String(room.capacity), icon: "user" });
    info.push({ label: "Academic Session", value: session.name, icon: "calendar" });
  } else {
    info.push({ label: "Laboratory", value: "Practical sessions", icon: "lab" });
    info.push({ label: "Department", value: department?.name || "All departments", icon: "book" });
    info.push({ label: "Academic Session", value: session.name, icon: "calendar" });
    info.push({ label: "Version", value: `Version ${timetable.version}`, icon: "card" });
  }

  const code = department?.code || institution.code;
  const prefix = "GGI";
  let name: string;
  if (request.view === "class" && section) name = `${prefix}_${code}_Sem${section.semesterNumber}_Section${section.name}_Timetable`;
  else if (request.view === "student" && targetStudent) name = `${prefix}_Student_${targetStudent.rollNumber}_Timetable`;
  else if (request.view === "faculty") name = `${prefix}_Faculty_Weekly_Timetable`;
  else if (request.view === "department") name = `${prefix}_${code}_Department_Timetable`;
  else if (request.view === "program" && program) name = `${prefix}_${program.code}_Program_Timetable`;
  else if (request.view === "classroom" && room) name = `${prefix}_Classroom_${room.number}_Timetable`;
  else name = `${prefix}_Laboratory_Timetable`;
  if (timetable.status !== "PUBLISHED") name += "_DRAFT";

  return {
    institutionName: institution.name || process.env.PDF_INSTITUTION_NAME || "Gulzar Group of Institutes",
    institutionAddress: institution.address || process.env.PDF_INSTITUTION_ADDRESS || "Khanna, Ludhiana, Punjab, India",
    logoUrl: institution.logoUrl || process.env.PDF_LOGO_URL || null,
    sessionName: session.name,
    academicYear: academic,
    version: timetable.version,
    status: timetable.status,
    generatedAt: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: institution.timezone || "Asia/Kolkata" }),
    title: viewTitles[request.view] + (timetable.status === "PUBLISHED" ? "" : " — DRAFT"),
    view: request.view,
    info,
    days,
    slots,
    entries: pdfEntries,
    subjects,
    filename: `${safeFilename(name)}.pdf`,
  };
}
