import { requireUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { decideEnrollment } from "@/lib/actions";
import Link from "next/link";
import { AdminHeader, AdminTable } from "@/components/admin-management";
export default async function Page() {
  const user = await requireUser(["HOD"]);
  const requests = await prisma.enrollment.findMany({ where: { status: "PENDING", offering: { departmentId: user.departmentId || "", session: { institutionId: user.institutionId } } }, include: { student: { include: { user: true } }, offering: { include: { subject: true } } }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] });
  return <>
    <AdminHeader eyebrow="DEPARTMENT WORKSPACE" title="Elective approvals" description="Review requests for offerings owned by your department.">
      <Link className="button secondary" href="/hod/dashboard">Back to overview</Link>
    </AdminHeader>
    <AdminTable title="Pending requests" heading columns={["Student", "Roll number", "Subject code", "Subject", "Credits"]} filterLabel="Subject"
      rows={requests.map(r => ({
        id: r.id,
        group: r.offering.subject.name,
        cells: [r.student.user.name, r.student.rollNumber, r.offering.subject.code, r.offering.subject.name, r.offering.subject.credits],
        actions: <form className="row-actions" action={decideEnrollment}>
          <input type="hidden" name="enrollmentId" value={r.id} />
          <button className="button small" name="decision" value="CONFIRMED">Approve</button>
          <button className="button small secondary" name="decision" value="REJECTED">Reject</button>
        </form>,
      }))} />
  </>;
}
