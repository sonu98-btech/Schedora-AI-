import Link from "next/link";
import { requireUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { buildSnapshot } from "@/lib/scheduling";
import { AdminHeader, AdminDialog, AdminDialogForm, AdminTable } from "@/components/admin-management";
import { GenerationForm } from "@/components/generation-form";
import { GenerationJobsRefresh } from "@/components/generation-jobs-refresh";
import { InstitutionLogoInput } from "@/components/institution-logo-input";
import { deleteGenerationJob, updateInstitutionBranding } from "@/lib/actions";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export default async function Page() {
  const admin = await requireUser(["ADMIN"]);
  const [sessions, jobs, slots, institution] = await Promise.all([
    prisma.academicSession.findMany({ where: { institutionId: admin.institutionId }, orderBy: { startDate: "desc" } }),
    prisma.generationJob.findMany({ where: { session: { institutionId: admin.institutionId } }, include: { session: true }, orderBy: [{ createdAt: "desc" }, { id: "asc" }] }),
    prisma.timeSlot.findMany({ where: { session: { institutionId: admin.institutionId }, sectionId: null }, orderBy: [{ sessionId: "asc" }, { period: "asc" }, { start: "asc" }] }),
    prisma.institution.findUniqueOrThrow({ where: { id: admin.institutionId } }),
  ]);
  async function generate(form: FormData) { "use server";
    const user = await requireUser(["ADMIN"]);
    const sessionId = z.string().min(1).parse(form.get("sessionId"));
    const lunchPeriod = z.coerce.number().int().positive().parse(form.get("lunchPeriod"));
    const session = await prisma.academicSession.findFirst({ where: { id: sessionId, institutionId: user.institutionId } });
    if (!session) throw new Error("Academic session not found.");
    const lunchSlot = await prisma.timeSlot.findFirst({ where: { sessionId, sectionId: null, period: lunchPeriod } });
    if (!lunchSlot) throw new Error("Choose a valid lunch period for this academic session.");
    const [sessionSlots, rooms, offerings] = await Promise.all([
      prisma.timeSlot.findMany({ where: { sessionId, sectionId: null }, select: { period: true } }),
      prisma.room.count({ where: { institutionId: user.institutionId, active: true } }),
      prisma.courseOffering.findMany({ where: { sessionId }, select: { subject: { select: { code: true } }, weeklySessions: true } }),
    ]);
    const availableSlotCount = sessionSlots.filter(slot => slot.period !== lunchPeriod).length;
    const requiredLectures = offerings.reduce((total, offering) => total + offering.weeklySessions, 0);
    if (!rooms) throw new Error("No active rooms are configured. Add at least one room before generating.");
    if (requiredLectures > availableSlotCount * rooms) {
      throw new Error(`Generation is not possible: ${requiredLectures} lectures are required, but the configured rooms and teaching periods provide only ${availableSlotCount * rooms} placements after lunch.`);
    }
    const snapshot = await buildSnapshot(sessionId, user.institutionId, lunchPeriod);
    await prisma.$transaction(async tx => {
      await tx.timeSlot.updateMany({ where: { sessionId }, data: { isBreak: false } });
      await tx.timeSlot.updateMany({ where: { sessionId, period: lunchPeriod }, data: { isBreak: true } });
      await tx.generationJob.create({ data: { sessionId, requestedBy: user.id, snapshot } });
    });
    revalidatePath("/admin/generate");
  }
  return <>
    <AdminHeader eyebrow="AI SCHEDULING" title="Timetable generator" description="Queue a timetable generation job. Refresh to see the latest job status.">
      <Link className="button secondary" href="/admin/timetables">View timetable</Link>
      <Link className="button secondary" href="/admin/generate/advanced">Advanced generation settings</Link>
      <AdminDialog title="Edit institute" secondary><AdminDialogForm action={updateInstitutionBranding}>
        <label>Institute name<input name="name" defaultValue={institution.name} required maxLength={200} /></label>
        <label>Institute address<textarea name="address" defaultValue={institution.address || ""} maxLength={500} rows={3} /></label>
        <InstitutionLogoInput defaultValue={institution.logoUrl || ""} />
        <p className="muted">Upload a PNG, JPG, or WebP file. WebP is converted for PDF compatibility.</p>
        <button className="button">Save institute details</button>
      </AdminDialogForm></AdminDialog>
      <AdminDialog title="Start generation"><AdminDialogForm action={generate}><GenerationForm sessions={sessions.map(session => ({ id: session.id, name: session.name }))} slots={slots.map(slot => ({ sessionId: slot.sessionId, period: slot.period, start: slot.start, end: slot.end }))} /><p className="muted">The selected period becomes lunch for every program and section in this session. The worker must be running; only confirmed enrollments are included.</p><button className="button">Queue generation</button></AdminDialogForm></AdminDialog>
    </AdminHeader>
    <GenerationJobsRefresh active={jobs.some(job => job.status === "QUEUED" || job.status === "SOLVING")}><AdminTable title="Generation jobs" columns={["Session", "Status", "Solver result", "Created at"]} filterLabel="Status" rows={jobs.map(job => ({ id: job.id, group: job.status, cells: [job.session.name, job.status, job.error || (job.solverStatus === "INFEASIBLE" ? "No feasible timetable for the selected constraints." : job.solverStatus) || "Waiting for worker", job.createdAt.toLocaleString()], actions: <div className="department-row-actions">
        <AdminDialog icon="delete" title={`Delete generation job ${job.id}`}><AdminDialogForm action={deleteGenerationJob}>
          <input type="hidden" name="jobId" value={job.id} />
          <p className="muted">Delete this generation job?</p><button className="button danger-button">Delete job</button>
        </AdminDialogForm></AdminDialog>
      </div> }))} /></GenerationJobsRefresh>
  </>;
}
