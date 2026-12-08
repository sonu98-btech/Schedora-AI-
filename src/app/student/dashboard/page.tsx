import Link from "next/link";
import { requireUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { AdminHeader, AdminTable } from "@/components/admin-management";

export default async function Page() {
  const user = await requireUser(["STUDENT"]);
  const student = await prisma.student.findUnique({ where: { userId: user.id }, include: { program: true, enrollments: { include: { offering: { include: { subject: true } } } } } });
  const enrollments = student?.enrollments ?? [];
  const confirmed = enrollments.filter(e => e.status === "CONFIRMED");
  const stats = [
    ["Registered credits", confirmed.reduce((sum, e) => sum + e.offering.subject.credits, 0)],
    ["Confirmed subjects", confirmed.length],
    ["Pending requests", enrollments.filter(e => e.status === "PENDING").length],
  ];
  return <>
    <AdminHeader eyebrow="STUDENT OVERVIEW" title={`Good day, ${user.name}`} description={student ? `${student.program.name} · ${student.rollNumber}` : "Your academic overview"}>
      <Link className="button secondary" href="/student/electives">Browse electives</Link>
      <Link className="button" href="/student/timetable">View timetable</Link>
    </AdminHeader>
    <div className="stats">{stats.map(([label, count]) => <div className="stat" key={label}><span>{label}</span><strong>{count}</strong></div>)}</div>
    <AdminTable title="My subjects" heading filterLabel="Status" columns={["Code", "Subject", "Credits", "Status"]}
      rows={enrollments.map(({ id, status, offering: { subject } }) => ({ id, group: status, cells: [subject.code, subject.name, subject.credits, status] }))} />
  </>;
}
