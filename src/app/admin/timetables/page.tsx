import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { buildSnapshot, snapshotsMatch, validateAssignments } from "@/lib/scheduling";
import { AdminHeader, AdminTable } from "@/components/admin-management";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export default async function Page() {
  const admin = await requireUser(["ADMIN"]);
  const timetables = await prisma.timetable.findMany({ where: { session: { institutionId: admin.institutionId } }, include: { session: true, job: { select: { solverStatus: true } }, _count: { select: { entries: true } }, entries: { take: 1, select: { offering: { select: { departmentId: true } } } } }, orderBy: { createdAt: "desc" } });
  async function publish(form: FormData) {
    "use server";
    const user = await requireUser(["ADMIN"]);
    const timetableId = z.string().min(1).parse(form.get("timetableId"));
    const timetable = await prisma.timetable.findFirst({ where: { id: timetableId, status: "DRAFT", session: { institutionId: user.institutionId } }, include: { job: true, entries: true } });
    if (!timetable) throw new Error("Draft not found.");
    const current = await buildSnapshot(timetable.sessionId, user.institutionId);
    if (!snapshotsMatch(current, timetable.job.snapshot)) throw new Error("Scheduling inputs changed; generate a new timetable before publishing.");
    await validateAssignments(current, timetable.entries.map(e => ({ event_id: `${e.offeringId}:${e.eventNumber}`, slot: e.slotId, room_id: e.roomId })));
    await prisma.$transaction(async tx => {
      const updated = await tx.timetable.updateMany({ where: { id: timetableId, status: "DRAFT" }, data: { status: "PUBLISHED", publishedAt: new Date() } });
      if (!updated.count) throw new Error("This draft has already been published.");
      await tx.timetable.updateMany({ where: { sessionId: timetable.sessionId, status: "PUBLISHED", id: { not: timetableId } }, data: { status: "ARCHIVED" } });
      const users = await tx.user.findMany({ where: { institutionId: user.institutionId, active: true }, select: { id: true } });
      await tx.notification.createMany({ data: users.map(u => ({ userId: u.id, title: "Timetable published", message: "A new academic timetable is now available in your workspace." })) });
    });
    revalidatePath("/admin/timetables");
  }
  return <>
    <AdminHeader eyebrow="REVIEW & PUBLISH" title="Timetables" description="Review generated timetables, or validate and publish a draft.">
      <Link className="button" href="/admin/generate">Open generator</Link>
    </AdminHeader>
    <AdminTable title="Timetables" tableClassName="timetable-list-table" columns={["Session", "Version", "Status", "Solver", "Scheduled sessions"]} filterLabel="Status" rows={timetables.map(t => ({
      id: t.id, group: t.status, cells: [t.session.name, t.version, t.status, t.job.solverStatus ?? "—", t._count.entries],
      actions: <div className="timetable-row-actions">
        <Link className="button small secondary" href={`/admin/timetables/${t.id}`}>View & export</Link>
        {t.status === "DRAFT" && <form action={publish}><input type="hidden" name="timetableId" value={t.id} /><button className="button small">Validate & publish</button></form>}
      </div>,
    }))} />
  </>;
}
