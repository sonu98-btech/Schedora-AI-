import Link from "next/link";
import { AdminHeader } from "@/components/admin-management";
import { requireUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";

export default async function Page() {
  const user = await requireUser(["HOD"]);
  const departmentId = user.departmentId ?? "";
  const scope = { departmentId, user: { institutionId: user.institutionId } };
  const [department, faculty, students, pending] = await Promise.all([
    prisma.department.findFirst({ where: { id: departmentId, institutionId: user.institutionId } }),
    prisma.faculty.count({ where: scope }),
    prisma.student.count({ where: scope }),
    prisma.enrollment.count({ where: { status: "PENDING", offering: { departmentId, session: { institutionId: user.institutionId } } } }),
  ]);

  return <>
    <AdminHeader eyebrow="DEPARTMENT OVERVIEW" title={department?.name ?? "Department"} description={`Welcome back, ${user.name}. Review elective requests and view your department’s schedule.`}>
      <Link className="button secondary" href="/hod/timetable">View timetable</Link>
      <Link className="button" href="/hod/enrollments">Review elective requests</Link>
    </AdminHeader>
    <div className="stats">
      <div className="stat"><span>Faculty</span><strong>{faculty}</strong></div>
      <div className="stat"><span>Students</span><strong>{students}</strong></div>
      <div className="stat"><span>Pending elective requests</span><strong>{pending}</strong></div>
    </div>
  </>;
}
