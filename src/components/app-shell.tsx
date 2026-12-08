import Link from "next/link";
import { signOut } from "@/auth";
import type { Role } from "@prisma/client";

const navigation: Record<Role, { label: string; href: string }[]> = {
  ADMIN: [
    { label: "Overview", href: "/admin/dashboard" },
    { label: "Departments", href: "/admin/academic/departments" },
    { label: "Programs", href: "/admin/academic/programs" },
    { label: "Academic sessions", href: "/admin/academic/sessions" },
    { label: "Sections", href: "/admin/academic/sections" },
    { label: "Credit limits", href: "/admin/academic/credit-rules" },
    { label: "Subjects", href: "/admin/academic/subjects" },
    { label: "People", href: "/admin/people" },
    { label: "Course offerings", href: "/admin/offerings" },
    { label: "Rooms & slots", href: "/admin/resources" },
    { label: "AI generator", href: "/admin/generate" },
    { label: "Timetables", href: "/admin/timetables" },
  ],
  HOD: [{ label: "Overview", href: "/hod/dashboard" }, { label: "Elective approvals", href: "/hod/enrollments" }, { label: "Timetable", href: "/hod/timetable" }],
  FACULTY: [{ label: "Overview", href: "/faculty/dashboard" }, { label: "Availability", href: "/faculty/availability" }, { label: "My timetable", href: "/faculty/timetable" }],
  STUDENT: [{ label: "Overview", href: "/student/dashboard" }, { label: "Choose electives", href: "/student/electives" }, { label: "My timetable", href: "/student/timetable" }],
};

export function AppShell({ role, name, children }: { role: Role; name: string; children: React.ReactNode }) {
  return <div className="app-shell"><aside className="sidebar"><Link href="/" className="brand"><span className="mark">S</span> Schedora AI</Link><p className="side-label">{role} WORKSPACE</p><nav>{navigation[role].map(item => <Link key={item.href} href={item.href}>{item.label}<span>›</span></Link>)}</nav><div className="side-bottom"><span>{name}</span><form action={async () => { "use server"; await signOut({ redirectTo: "/login" }); }}><button className="plain">Sign out</button></form></div></aside><div className="workspace"><main className="workspace-main">{children}</main></div></div>;
}
