import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { decideEnrollment } from "@/lib/actions";
import { AdminHeader, AdminTable } from "@/components/admin-management";

export default async function Page() {
  const admin = await requireUser(["ADMIN"]);
  const requests = await prisma.enrollment.findMany({
    where: { status: "PENDING", offering: { session: { institutionId: admin.institutionId } } },
    include: {
      student: { include: { user: true, department: true, program: true, section: true } },
      offering: { include: { subject: true, department: { include: { hod: true } } } },
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });

  return <>
    <AdminHeader eyebrow="ACADEMIC APPROVALS" title="Pending approvals" description="Review elective requests submitted by students and the HOD responsible for each department.">
      <Link className="button secondary" href="/admin/dashboard">Back to overview</Link>
    </AdminHeader>
    <AdminTable title="Pending requests" heading filterLabel="Department" columns={["Student", "Applied subject", "Department", "Requested HOD", "Requested"]}
      rows={requests.map(request => ({
        id: request.id,
        group: request.offering.department.name,
        cells: [
          `${request.student.user.name} · ${request.student.rollNumber}`,
          `${request.offering.subject.code} · ${request.offering.subject.name}`,
          request.offering.department.name,
          request.offering.department.hod ? `${request.offering.department.hod.name} · ${request.offering.department.hod.email}` : "Not assigned",
          request.createdAt.toLocaleString(),
        ],
        actions: <form className="row-actions" action={decideEnrollment}>
          <input type="hidden" name="enrollmentId" value={request.id} />
          <button className="button small" name="decision" value="CONFIRMED">Approve</button>
          <button className="button small secondary" name="decision" value="REJECTED">Reject</button>
        </form>,
      }))} />
  </>;
}
