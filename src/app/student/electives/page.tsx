import { requireUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { requestElective } from "@/lib/actions";
import { AdminHeader, AdminTable } from "@/components/admin-management";

export default async function Page() {
  const user = await requireUser(["STUDENT"]);
  const student = await prisma.student.findUnique({ where: { userId: user.id }, include: { enrollments: true, section: true } });
  const semester = student?.section.semesterNumber ?? 0;
  const offerings = student ? await prisma.courseOffering.findMany({
    where: {
      session: { institutionId: user.institutionId, active: true },
      OR: [
        { eligibleProgramId: student.programId },
        { eligiblePrograms: { some: { programId: student.programId, AND: [
          { OR: [{ minSemester: null }, { minSemester: { lte: semester } }] },
          { OR: [{ maxSemester: null }, { maxSemester: { gte: semester } }] },
        ] } } },
      ],
      registrationOpen: true,
      subject: { category: { not: "CORE" } },
    },
    include: { subject: true, department: true, _count: { select: { enrollments: { where: { status: { in: ["PENDING", "CONFIRMED"] } } } } } },
    orderBy: [{ subject: { code: "asc" } }, { id: "asc" }],
  }) : [];
  const enrollments = new Map(student?.enrollments.map(e => [e.offeringId, e.status]));

  return <>
    <AdminHeader eyebrow="STUDENT WORKSPACE" title="Explore electives" description="Browse available courses across departments. Credit limits and seats are checked when you submit." />
    <AdminTable title="Available electives" heading filterLabel="Department" columns={["Code", "Subject", "Department", "Category", "Credits", "Used seats", "Status"]}
      rows={offerings.map(o => {
        const status = enrollments.get(o.id);
        const full = o._count.enrollments >= o.capacity;
        return {
          id: o.id,
          group: o.department.code,
          cells: [o.subject.code, o.subject.name, o.department.code, o.subject.category, o.subject.credits, `${o._count.enrollments}/${o.capacity}`, status ?? (full ? "Full" : "Open")],
          actions: !status && !full ? <form action={requestElective}>
            <input type="hidden" name="offeringId" value={o.id} />
            <button className="button small">Request enrollment</button>
          </form> : undefined,
        };
      })} />
  </>;
}
