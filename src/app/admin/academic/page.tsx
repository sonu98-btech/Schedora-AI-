import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { Heading } from "@/components/heading";

export default async function Academic() {
  const user = await requireUser(["ADMIN"]);
  const where = { institutionId: user.institutionId };
  const [departments, programs, sessions, sections, subjects, rules] = await Promise.all([
    prisma.department.count({ where }),
    prisma.program.count({ where: { department: { institutionId: user.institutionId } } }),
    prisma.academicSession.count({ where }),
    prisma.section.count({ where: { program: { department: { institutionId: user.institutionId } } } }),
    prisma.subject.count({ where: { department: { institutionId: user.institutionId } } }),
    prisma.creditRule.count({ where: { session: { institutionId: user.institutionId } } }),
  ]);
  const modules = [
    { href: "/admin/academic/departments", label: "Departments", description: "Organise the institution into academic departments.", count: departments },
    { href: "/admin/academic/programs", label: "Programs", description: "Define degree programs and their semesters.", count: programs },
    { href: "/admin/academic/sessions", label: "Academic sessions", description: "Set academic years with their start and end dates.", count: sessions },
    { href: "/admin/academic/sections", label: "Sections", description: "Group students by semester, section, and batch.", count: sections },
    { href: "/admin/academic/subjects", label: "Subjects", description: "Maintain the subject catalogue with credits and categories.", count: subjects },
    { href: "/admin/academic/credit-rules", label: "Credit limits", description: "Configure minimum and maximum credits per program.", count: rules },
  ];
  return <><Heading eyebrow="ADMINISTRATION" title="Academic setup" description="Choose a module to configure the structure your timetable will use." /><div className="cards">{modules.map(module => <article key={module.href}><b>{module.count} records</b><h3>{module.label}</h3><p>{module.description}</p><Link className="text-link" href={module.href}>Manage {module.label.toLowerCase()} →</Link></article>)}</div></>;
}
