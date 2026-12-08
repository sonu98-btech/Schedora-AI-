import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { Heading, Panel } from "@/components/heading";
import Link from "next/link";

export default async function AdminDashboard() {
  const user = await requireUser(["ADMIN"]);
  const scope = { institutionId: user.institutionId };
  const [departments, students, faculty, rooms, subjects, jobs, pending] = await Promise.all([
    prisma.department.count({ where: scope }), prisma.student.count({ where: { user: scope } }), prisma.faculty.count({ where: { user: scope } }), prisma.room.count({ where: scope }), prisma.subject.count({ where: { department: scope, active: true } }), prisma.generationJob.findMany({ where: { session: scope }, orderBy: { createdAt: "desc" }, take: 5, include: { session: true } }), prisma.enrollment.count({ where: { status: "PENDING", offering: { session: scope } } }),
  ]);
  const stats = [
    { label: "Students", count: students, href: "/admin/people" },
    { label: "Faculty", count: faculty, href: "/admin/people" },
    { label: "Departments", count: departments, href: "/admin/academic/departments" },
    { label: "Rooms", count: rooms, href: "/admin/resources" },
    { label: "Active subjects", count: subjects, href: "/admin/academic/subjects" },
    { label: "Pending approvals", count: pending, href: "/admin/approvals" },
  ];

  return <><Heading eyebrow="INSTITUTION OVERVIEW" title={`Good day, ${user.name}`} description="Your academic planning workspace at a glance." /><div className="stats">{stats.map(({ label, count, href }) => <Link className="stat" href={href} key={label} aria-label={`View ${label}`}><span>{label}</span><strong>{count}</strong></Link>)}</div><div className="two-columns"><Panel title="Recent generation jobs">{jobs.length ? <div className="list">{jobs.map(job => <div className="list-row" key={job.id}><span>{job.session.name}</span><strong>{job.status}</strong><small>{job.createdAt.toLocaleString()}</small></div>)}</div> : <p className="muted">No timetables generated yet.</p>}<Link className="text-link" href="/admin/generate">Open generator →</Link></Panel><Panel title="Get started"><p className="muted">Create academic records before generating a timetable.</p><div className="quick-links"><Link href="/admin/academic">Set up academic data →</Link><Link href="/admin/people">Add faculty and students →</Link><Link href="/admin/resources">Configure rooms and periods →</Link></div></Panel></div></>;
}
