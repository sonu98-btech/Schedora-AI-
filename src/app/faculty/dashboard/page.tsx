import { requireUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { AdminHeader, AdminTable } from "@/components/admin-management";
import Link from "next/link";
export default async function Page() {
  const user = await requireUser(["FACULTY"]);
  const faculty = await prisma.faculty.findUnique({
    where: { userId: user.id },
    include: { allocations: { include: { offering: { include: { subject: true, session: true } } } } },
  });
  const assignments = faculty?.allocations ?? [];

  return <>
    <AdminHeader eyebrow="FACULTY OVERVIEW" title={`Good day, ${user.name}`} description="Your teaching assignments and weekly schedule at a glance.">
      <Link className="button secondary" href="/faculty/availability">Set availability</Link>
      <Link className="button" href="/faculty/timetable">View timetable</Link>
    </AdminHeader>
    <div className="stats">
      <div className="stat"><span>Assigned offerings</span><strong>{assignments.length}</strong></div>
      <div className="stat"><span>Weekly sessions</span><strong>{assignments.reduce((sum, a) => sum + a.offering.weeklySessions, 0)}</strong></div>
    </div>
    <AdminTable title="My subjects" heading columns={["Code", "Subject", "Session", "Periods per week"]} filterLabel="Session"
      rows={assignments.map(({ id, offering }) => ({
        id,
        group: offering.session.name,
        cells: [offering.subject.code, offering.subject.name, offering.session.name, offering.weeklySessions],
      }))} />
  </>;
}
