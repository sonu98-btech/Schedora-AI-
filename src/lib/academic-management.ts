"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";

export type AcademicModule = "program" | "session" | "section" | "subject" | "credit rule";
const text = z.string().trim().min(1).max(150);
const id = z.string().min(1);
const positive = z.coerce.number().int().positive();
const code = z.string().trim().regex(/^[A-Za-z0-9_-]{2,30}$/).transform(value => value.toUpperCase());

export async function saveAcademicRecord(module: AcademicModule, recordId: string | null, form: FormData | null) {
  const { institutionId } = await requireUser(["ADMIN"]);
  const department = { institutionId };
  const program = { department };
  const session = { institutionId };
  const remove = form === null;
  if (remove && !recordId) return "Select a record to delete.";
  const fields = Object.fromEntries(form ?? []);
  try {
    switch (module) {
      case "program": {
        if (remove) { await prisma.program.delete({ where: { id: recordId!, department } }); break; }
        const data = z.object({ name: text, code, departmentId: id, totalSemesters: positive }).parse(fields);
        if (!(await prisma.department.findFirst({ where: { ...department, id: data.departmentId } }))) return "Select a valid department.";
        if (recordId) {
          const current = await prisma.program.findFirst({ where: { id: recordId, department }, include: { sections: { where: { semesterNumber: { gt: data.totalSemesters } }, take: 1 } } });
          if (!current) return "Program not found.";
          if (current.sections.length) return "An existing section uses a higher semester number.";
          if (current.departmentId !== data.departmentId) return "The department of an existing program cannot be changed.";
          await prisma.program.update({ where: { id: recordId, department }, data });
        } else await prisma.program.create({ data });
        break;
      }
      case "session": {
        if (remove) { await prisma.academicSession.delete({ where: { id: recordId!, ...session } }); break; }
        const data = z.object({ name: text, startDate: z.coerce.date(), endDate: z.coerce.date() }).parse(fields);
        if (data.startDate >= data.endDate) return "End date must be after start date.";
        if (recordId) await prisma.academicSession.update({ where: { id: recordId, ...session }, data });
        else await prisma.academicSession.create({ data: { ...data, institutionId } });
        break;
      }
      case "section": {
        if (remove) { await prisma.section.delete({ where: { id: recordId!, program, students: { none: {} }, offerings: { none: {} }, slots: { none: {} } } }); break; }
        const data = z.object({ name: text, batch: text, programId: id, semesterNumber: positive }).parse(fields);
        const selected = await prisma.program.findFirst({ where: { id: data.programId, department } });
        if (!selected || data.semesterNumber > selected.totalSemesters) return "Select a valid program and semester.";
        if (recordId) await prisma.section.update({ where: { id: recordId, program, programId: data.programId }, data });
        else await prisma.section.create({ data });
        break;
      }
      case "subject": {
        if (remove) { await prisma.subject.delete({ where: { id: recordId!, department } }); break; }
        const data = z.object({ name: text, code, departmentId: id, credits: positive, category: z.enum(["CORE", "ELECTIVE", "MULTIDISCIPLINARY", "PRACTICAL"]) }).parse(fields);
        if (!(await prisma.department.findFirst({ where: { ...department, id: data.departmentId } }))) return "Select a valid department.";
        if (recordId) await prisma.subject.update({ where: { id: recordId, department, departmentId: data.departmentId }, data });
        else await prisma.subject.create({ data });
        break;
      }
      case "credit rule": {
        if (remove) { await prisma.creditRule.delete({ where: { id: recordId!, program, session } }); break; }
        const data = z.object({ programId: id, sessionId: id, minimumCredits: z.coerce.number().int().min(0), maximumCredits: positive }).parse(fields);
        if (data.minimumCredits > data.maximumCredits) return "Minimum credits cannot exceed maximum credits.";
        const [validProgram, validSession] = await Promise.all([
          prisma.program.findFirst({ where: { id: data.programId, department } }),
          prisma.academicSession.findFirst({ where: { id: data.sessionId, ...session } }),
        ]);
        if (!validProgram || !validSession) return "Select a valid program and session.";
        if (recordId) await prisma.creditRule.update({ where: { id: recordId, program, session }, data });
        else await prisma.creditRule.create({ data });
        break;
      }
      default: return "Unknown academic module.";
    }
  } catch (error) {
    if (error instanceof z.ZodError) return "Check the form values and try again.";
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return "A record with these details already exists.";
    if (remove) return "Could not delete this record. Check whether it is still in use.";
    return "Could not save this record. Please try again.";
  }
  revalidatePath("/admin/academic", "layout");
  return "";
}
