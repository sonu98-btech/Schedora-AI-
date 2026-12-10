"use server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { requireUser } from "@/lib/access";
import { hash } from "bcryptjs";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const text = z.string().trim().min(1).max(150);
const code = z.string().trim().min(2).max(30).regex(/^[A-Za-z0-9_-]+$/);
const id = z.string().min(1);
const positive = z.coerce.number().int().positive();
function value(form: FormData, key: string) { return form.get(key); }

export async function updateInstitutionBranding(form: FormData) {
  const user = await requireUser(["ADMIN"]);
  const result = z.object({
    name: z.string().trim().min(1, "Institute name is required.").max(200),
    address: z.string().trim().max(500).optional().default(""),
    logoUrl: z.string().trim().max(5000000).refine(value => !value || /^https?:\/\/|^data:image\//.test(value), "Logo must be an HTTPS URL or an image data URL.").optional().default(""),
  }).safeParse({ name: value(form, "name"), address: value(form, "address") || "", logoUrl: value(form, "logoUrl") || "" });
  if (!result.success) throw new Error(result.error.issues[0]?.message || "Enter valid institute details.");
  await prisma.institution.update({ where: { id: user.institutionId }, data: { name: result.data.name, address: result.data.address || null, logoUrl: result.data.logoUrl || null } });
  revalidatePath("/admin/generate");
  revalidatePath("/admin/timetables", "layout");
}

export async function updateGenerationSettings(form: FormData) {
  const user = await requireUser(["ADMIN"]);
  const sessionId = id.parse(value(form, "sessionId"));
  const session = await prisma.academicSession.findFirst({ where: { id: sessionId, institutionId: user.institutionId } });
  if (!session) throw new Error("Academic session not found.");

  const updates = Array.from(form.entries())
    .filter(([key]) => key.startsWith("weeklySessions:"))
    .map(([key, raw]) => ({ id: key.slice("weeklySessions:".length), weeklySessions: Number(raw) }));
  if (!updates.length) throw new Error("Add at least one course offering before saving generation settings.");
  if (updates.some(item => !Number.isInteger(item.weeklySessions) || item.weeklySessions < 1 || item.weeklySessions > 7)) {
    throw new Error("Lectures per week must be a whole number from 1 to 7.");
  }

  const offerings = await prisma.courseOffering.findMany({ where: { id: { in: updates.map(item => item.id) }, sessionId, session: { institutionId: user.institutionId } }, select: { id: true } });
  if (offerings.length !== updates.length) throw new Error("One or more course offerings are invalid for this session.");
  await prisma.$transaction(updates.map(item => prisma.courseOffering.update({ where: { id: item.id }, data: { weeklySessions: item.weeklySessions } })));
  revalidatePath("/admin/generate");
  revalidatePath("/admin/generate/advanced");
}

export async function addDepartment(form: FormData) {
  const user = await requireUser(["ADMIN"]);
  const input = z.object({ name: text, code }).parse({ name: value(form, "name"), code: value(form, "code") });
  await prisma.department.create({ data: { ...input, code: input.code.toUpperCase(), institutionId: user.institutionId } });
  revalidatePath("/admin/academic", "layout");
}

export async function updateDepartment(departmentId: string, form: FormData) {
  const user = await requireUser(["ADMIN"]);
  const input = z.object({ name: text, code }).parse({ name: form.get("name"), code: form.get("code") });
  await prisma.department.update({ where: { id: departmentId, institutionId: user.institutionId }, data: { ...input, code: input.code.toUpperCase() } });
  revalidatePath("/admin/academic", "layout");
}

export async function deleteDepartment(departmentId: string) {
  const user = await requireUser(["ADMIN"]);
  await prisma.department.delete({ where: { id: departmentId, institutionId: user.institutionId } });
  revalidatePath("/admin/academic", "layout");
}

export async function addProgram(form: FormData) {
  const user = await requireUser(["ADMIN"]);
  const input = z.object({ name: text, code, departmentId: id, totalSemesters: positive }).parse(Object.fromEntries(form));
  const department = await prisma.department.findFirst({ where: { id: input.departmentId, institutionId: user.institutionId } });
  if (!department) throw new Error("Department not found.");
  await prisma.program.create({ data: { ...input, code: input.code.toUpperCase() } });
  revalidatePath("/admin/academic", "layout");
}

export type SessionFormState = { error: string; success: string };

export async function addSession(_previous: SessionFormState, form: FormData): Promise<SessionFormState> {
  const user = await requireUser(["ADMIN"]);
  const result = z.object({ name: text, startDate: z.coerce.date(), endDate: z.coerce.date() }).safeParse(Object.fromEntries(form));
  if (!result.success) return { error: "Enter a session name and valid start and end dates.", success: "" };
  const input = result.data;
  if (input.startDate >= input.endDate) {
    const start = input.startDate.toISOString().slice(0, 10);
    const end = input.endDate.toISOString().slice(0, 10);
    return { error: `End date must be after start date. You entered ${start} to ${end}; check both years.`, success: "" };
  }
  try {
    await prisma.academicSession.create({ data: { ...input, institutionId: user.institutionId } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "A session with this name already exists. Choose another name.", success: "" };
    }
    throw error;
  }
  revalidatePath("/admin/academic", "layout");
  return { error: "", success: "Academic session added." };
}

export async function addSection(form: FormData) {
  const user = await requireUser(["ADMIN"]);
  const input = z.object({ programId: id, semesterNumber: positive, name: text, batch: text }).parse(Object.fromEntries(form));
  const program = await prisma.program.findFirst({ where: { id: input.programId, department: { institutionId: user.institutionId } } });
  if (!program || input.semesterNumber > program.totalSemesters) throw new Error("Invalid program or semester.");
  await prisma.section.create({ data: input });
  revalidatePath("/admin/academic", "layout");
}

export async function addSubject(form: FormData) {
  const user = await requireUser(["ADMIN", "HOD"]);
  const input = z.object({ departmentId: id, code, name: text, category: text, credits: positive }).parse(Object.fromEntries(form));
  if (user.role === "HOD" && user.departmentId !== input.departmentId) throw new Error("Department access denied.");
  const department = await prisma.department.findFirst({ where: { id: input.departmentId, institutionId: user.institutionId } });
  if (!department) throw new Error("Department not found.");
  await prisma.subject.create({ data: { ...input, code: input.code.toUpperCase() } });
  revalidatePath("/admin/academic", "layout");
}

export type PersonFormState = { error: string; success: string };

export async function addPerson(_previous: PersonFormState, form: FormData): Promise<PersonFormState> {
  const admin = await requireUser(["ADMIN"]);
  const parsed = z.object({ name: text, email: z.string().trim().email(), loginId: z.string().trim().min(2).max(150).regex(/^[A-Za-z0-9._@+-]+$/), password: z.string().min(12), role: z.enum(["HOD", "FACULTY", "STUDENT"]), departmentId: id, employeeId: z.string().optional(), rollNumber: z.string().optional(), programId: z.string().optional(), sectionId: z.string().optional() }).safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    return { error: field === "loginId" ? "Login ID can contain letters, numbers, periods, @, +, hyphens, and underscores." : `Check the ${String(field || "account")} field. Passwords must have at least 12 characters.`, success: "" };
  }
  const input = parsed.data;
  const department = await prisma.department.findFirst({ where: { id: input.departmentId, institutionId: admin.institutionId } });
  if (!department) return { error: "Select a valid department.", success: "" };
  const program = input.role === "STUDENT" ? await prisma.program.findFirst({ where: { id: input.programId, departmentId: department.id } }) : null;
  const section = input.role === "STUDENT" ? await prisma.section.findFirst({ where: { id: input.sectionId, programId: program?.id } }) : null;
  if (input.role === "STUDENT" && (!section || !input.rollNumber?.trim())) return { error: "A student needs a valid program, section, and roll number.", success: "" };
  if (input.role !== "STUDENT" && !input.employeeId?.trim()) return { error: "Employee ID is required for faculty and HOD accounts.", success: "" };
  const email = input.email.toLowerCase();
  try {
    await prisma.$transaction(async tx => {
    const created = await tx.user.create({ data: { institutionId: admin.institutionId, departmentId: department.id, name: input.name, email, loginId: input.loginId.toLowerCase(), role: input.role, passwordHash: await hash(input.password, 12) } });
    if (input.role === "STUDENT") {
      const core = await tx.courseOffering.findMany({ where: { sectionId: section!.id, subject: { category: "CORE" } } });
      for (const offering of core) {
        const occupied = await tx.enrollment.count({ where: { offeringId: offering.id, status: { in: ["PENDING", "CONFIRMED"] } } });
        if (occupied >= offering.capacity) throw new Error("A required core offering has no seats left.");
      }
      const student = await tx.student.create({ data: { userId: created.id, departmentId: department.id, programId: program!.id, sectionId: section!.id, rollNumber: input.rollNumber! } });
      for (const offering of core) await tx.enrollment.create({ data: { studentId: student.id, offeringId: offering.id, status: "CONFIRMED" } });
    }
    else {
      await tx.faculty.create({ data: { userId: created.id, departmentId: department.id, employeeId: input.employeeId! } });
      if (input.role === "HOD") await tx.department.update({ where: { id: department.id }, data: { hodUserId: created.id } });
    }
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return { error: "Email, login ID, employee ID, or roll number is already in use.", success: "" };
    if (error instanceof Error && error.message === "A required core offering has no seats left.") return { error: error.message, success: "" };
    throw error;
  }
  revalidatePath("/admin/people");
  return { error: "", success: `${input.name} account created.` };
}

export async function updatePerson(userId: string, form: FormData) {
  const admin = await requireUser(["ADMIN"]);
  const input = z.object({ name: text, email: z.string().trim().email(), password: z.string().optional() }).parse(Object.fromEntries(form));
  const person = await prisma.user.findFirst({ where: { id: userId, institutionId: admin.institutionId } });
  if (!person) throw new Error("Account not found.");
  if (input.password && input.password.length < 12) throw new Error("The new password must contain at least 12 characters.");
  try {
    await prisma.user.update({ where: { id: person.id }, data: { name: input.name, email: input.email.toLowerCase(), ...(input.password ? { passwordHash: await hash(input.password, 12), sessionVersion: { increment: 1 } } : {}) } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw new Error("That email address is already in use.");
    throw error;
  }
  revalidatePath("/admin/people");
}

export async function deletePerson(userId: string) {
  const admin = await requireUser(["ADMIN"]);
  if (userId === admin.id) throw new Error("You cannot delete your own administrator account.");
  const person = await prisma.user.findFirst({ where: { id: userId, institutionId: admin.institutionId } });
  if (!person) throw new Error("Account not found.");
  try {
    await prisma.user.delete({ where: { id: person.id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") throw new Error("This account is still used by academic records and cannot be deleted.");
    throw error;
  }
  revalidatePath("/admin/people");
}

export async function addOffering(form: FormData) {
  const admin = await requireUser(["ADMIN"]);
  const input = z.object({ subjectId: id, sessionId: id, sectionId: z.string(), eligibleProgramId: z.string(), capacity: positive, weeklySessions: positive, durationMinutes: positive, roomType: text, facultyId: id, registrationOpen: z.boolean().default(false) }).parse({ ...Object.fromEntries(form), registrationOpen: form.has("registrationOpen") });
  const [subject, session, section, faculty, eligibleProgram] = await Promise.all([
    prisma.subject.findFirst({ where: { id: input.subjectId, department: { institutionId: admin.institutionId } } }),
    prisma.academicSession.findFirst({ where: { id: input.sessionId, institutionId: admin.institutionId } }),
    input.sectionId ? prisma.section.findFirst({ where: { id: input.sectionId, program: { department: { institutionId: admin.institutionId } } } }) : null,
    prisma.faculty.findFirst({ where: { id: input.facultyId, user: { institutionId: admin.institutionId } } }),
    input.eligibleProgramId ? prisma.program.findFirst({ where: { id: input.eligibleProgramId, department: { institutionId: admin.institutionId } } }) : null,
  ]);
  if (!subject || !session || !faculty || (input.sectionId && !section) || (input.eligibleProgramId && !eligibleProgram)) throw new Error("Invalid academic selection.");
  if (input.registrationOpen && !eligibleProgram) throw new Error("Choose the eligible program for elective registration.");
  if (input.durationMinutes < 30 || input.durationMinutes > 240) throw new Error("Session duration must be between 30 and 240 minutes.");
  await prisma.$transaction(async tx => {
    const students = section && subject.category === "CORE" ? await tx.student.findMany({ where: { sectionId: section.id } }) : [];
    if (students.length > input.capacity) throw new Error("Capacity is smaller than section enrollment.");
    await tx.courseOffering.create({ data: { subjectId: subject.id, sessionId: session.id, departmentId: subject.departmentId, sectionId: section?.id, eligibleProgramId: eligibleProgram?.id, capacity: input.capacity, weeklySessions: input.weeklySessions, durationMinutes: input.durationMinutes, roomType: input.roomType, registrationOpen: input.registrationOpen, allocations: { create: { facultyId: faculty.id } }, enrollments: { create: students.map(student => ({ studentId: student.id, status: "CONFIRMED" })) } } });
  });
  revalidatePath("/admin/offerings");
}

export async function setCreditRule(form: FormData) {
  const admin = await requireUser(["ADMIN"]);
  const input = z.object({ programId: id, sessionId: id, minimumCredits: z.coerce.number().int().min(0), maximumCredits: positive }).parse(Object.fromEntries(form));
  if (input.minimumCredits > input.maximumCredits) throw new Error("Minimum credits exceed maximum.");
  const [program, session] = await Promise.all([prisma.program.findFirst({ where: { id: input.programId, department: { institutionId: admin.institutionId } } }), prisma.academicSession.findFirst({ where: { id: input.sessionId, institutionId: admin.institutionId } })]);
  if (!program || !session) throw new Error("Invalid program or session.");
  await prisma.creditRule.upsert({ where: { programId_sessionId: { programId: program.id, sessionId: session.id } }, create: input, update: { minimumCredits: input.minimumCredits, maximumCredits: input.maximumCredits } });
  revalidatePath("/admin/academic", "layout");
}

export async function addRoom(form: FormData) {
  await saveRoom(null, form);
}

export async function saveRoom(roomId: string | null, form: FormData) {
  const admin = await requireUser(["ADMIN"]);
  const input = z.object({ number: text, building: text, type: z.enum(["CLASSROOM", "LAB"]), capacity: positive }).parse(Object.fromEntries(form));
  if (roomId) await prisma.room.update({ where: { id: roomId, institutionId: admin.institutionId }, data: input });
  else await prisma.room.create({ data: { ...input, institutionId: admin.institutionId } });
  revalidatePath("/admin/resources");
}

export async function addSlot(form: FormData) {
  await saveSlot(null, form);
}

export async function saveSlot(slotId: string | null, form: FormData) {
  const admin = await requireUser(["ADMIN"]);
  const clock = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
  const input = z.object({ sessionId: id, day: z.coerce.number().int().min(1).max(7), period: positive, start: clock, end: clock }).parse(Object.fromEntries(form));
  if (input.start >= input.end) throw new Error("End time must follow start time.");
  const minutes = (clock: string) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
  const duration = minutes(input.end) - minutes(input.start);
  if (duration < 30 || duration > 180) throw new Error("Period duration must be between 30 and 180 minutes.");
  const session = await prisma.academicSession.findFirst({ where: { id: input.sessionId, institutionId: admin.institutionId } });
  if (!session) throw new Error("Invalid academic session.");
  const overlap = await prisma.timeSlot.findFirst({ where: { ...(slotId ? { id: { not: slotId } } : {}), sessionId: session.id, day: input.day, start: { lt: input.end }, end: { gt: input.start } } });
  if (overlap) throw new Error("Time slot overlaps an existing period.");
  if (slotId) await prisma.timeSlot.update({ where: { id: slotId, sessionId: session.id }, data: input });
  else await prisma.timeSlot.create({ data: input });
  revalidatePath("/admin/resources");
}

export async function deleteResource(kind: "room" | "period", resourceId: string, _form: FormData) {
  const { institutionId } = await requireUser(["ADMIN"]);
  if (kind === "room") await prisma.room.delete({ where: { id: resourceId, institutionId } });
  else if (kind === "period") await prisma.timeSlot.delete({ where: { id: resourceId, session: { institutionId } } });
  else throw new Error("Invalid resource.");
  revalidatePath("/admin/resources");
}

export async function setAvailability(form: FormData) {
  const user = await requireUser(["FACULTY"]);
  const faculty = await prisma.faculty.findUnique({ where: { userId: user.id } });
  const slotId = id.parse(value(form, "slotId"));
  const slot = await prisma.timeSlot.findFirst({ where: { id: slotId, session: { institutionId: user.institutionId } } });
  if (!faculty || !slot) throw new Error("Invalid period.");
  const type = z.enum(["AVAILABLE", "UNAVAILABLE", "PREFERRED"]).parse(value(form, "type"));
  await prisma.facultyAvailability.upsert({ where: { facultyId_slotId: { facultyId: faculty.id, slotId } }, create: { facultyId: faculty.id, slotId, type }, update: { type } });
  revalidatePath("/faculty/availability");
}

export async function requestElective(form: FormData) {
  const user = await requireUser(["STUDENT"]);
  const offeringId = id.parse(value(form, "offeringId"));
  await prisma.$transaction(async tx => {
    // Lock the offering row so concurrent enrollment requests cannot exceed capacity.
    const rows = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM CourseOffering WHERE id = ${offeringId} FOR UPDATE`;
    if (!rows.length) throw new Error("Course not found.");
    const student = await tx.student.findUnique({ where: { userId: user.id }, include: { section: true, enrollments: { where: { status: { in: ["PENDING", "CONFIRMED"] } }, include: { offering: { include: { subject: true } } } } } });
    const semester = student?.section.semesterNumber ?? 0;
    const offering = await tx.courseOffering.findFirst({ where: { id: offeringId, session: { institutionId: user.institutionId, active: true }, registrationOpen: true, OR: [{ eligibleProgramId: student?.programId || "" }, { eligiblePrograms: { some: { programId: student?.programId || "", OR: [{ minSemester: null }, { minSemester: { lte: semester } }], AND: [{ OR: [{ maxSemester: null }, { maxSemester: { gte: semester } }] }] } } }] }, include: { subject: true } });
    if (!student || !offering || offering.subject.category === "CORE") throw new Error("Course is not open or you are not eligible.");
    const current = await tx.enrollment.count({ where: { offeringId, status: { in: ["PENDING", "CONFIRMED"] } } });
    if (current >= offering.capacity) throw new Error("No seats available.");
    if (student.enrollments.some(e => e.offeringId === offeringId)) throw new Error("Already enrolled.");
    const credits = student.enrollments.filter(e => e.offering.sessionId === offering.sessionId).reduce((sum, e) => sum + e.offering.subject.credits, 0);
    const rule = await tx.creditRule.findUnique({ where: { programId_sessionId: { programId: student.programId, sessionId: offering.sessionId } } });
    if (!rule) throw new Error("An academic credit rule must be configured before enrollment.");
    if (credits + offering.subject.credits > rule.maximumCredits) throw new Error(`Credit limit exceeded (${rule.maximumCredits}).`);
    await tx.enrollment.create({ data: { studentId: student.id, offeringId, status: offering.approvalRequired ? "PENDING" : "CONFIRMED" } });
  });
  revalidatePath("/student/electives");
}

export async function decideEnrollment(form: FormData) {
  const user = await requireUser(["ADMIN", "HOD"]);
  const enrollmentId = id.parse(value(form, "enrollmentId"));
  const decision = z.enum(["CONFIRMED", "REJECTED"]).parse(value(form, "decision"));
  const enrollment = await prisma.enrollment.findFirst({ where: { id: enrollmentId, status: "PENDING", offering: { department: { institutionId: user.institutionId, ...(user.role === "HOD" ? { id: user.departmentId! } : {}) } } } });
  if (!enrollment) throw new Error("Enrollment not found or access denied.");
  await prisma.enrollment.update({ where: { id: enrollment.id }, data: { status: decision } });
  revalidatePath("/hod/enrollments");
  revalidatePath("/admin/approvals");
}

export async function deleteGenerationJob(form: FormData) {
  const { institutionId } = await requireUser(["ADMIN"]);
  const jobId = id.parse(value(form, "jobId"));
  const job = await prisma.generationJob.findFirst({ where: { id: jobId, session: { institutionId } } });
  if (!job) throw new Error("Generation job not found.");
  await prisma.$transaction(async tx => {
    // A timetable has its own ID; the generation job ID is stored in
    // Timetable.jobId. Delete entries through that relation before deleting
    // the timetable, otherwise the foreign-key constraint is violated.
    await tx.timetableEntry.deleteMany({ where: { timetable: { jobId: job.id } } });
    await tx.timetable.deleteMany({ where: { jobId: job.id } });
    await tx.generationJob.delete({ where: { id: job.id } });
  });
  revalidatePath("/admin/generate");
}
