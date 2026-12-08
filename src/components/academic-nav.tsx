"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin/academic", label: "Overview" },
  { href: "/admin/academic/departments", label: "Departments" },
  { href: "/admin/academic/programs", label: "Programs" },
  { href: "/admin/academic/sessions", label: "Academic sessions" },
  { href: "/admin/academic/sections", label: "Sections" },
  { href: "/admin/academic/subjects", label: "Subjects" },
  { href: "/admin/academic/credit-rules", label: "Credit limits" },
];

export function AcademicNav() {
  const pathname = usePathname();
  return <nav className="sub-nav" aria-label="Academic setup sections">{links.map(link => <Link key={link.href} href={link.href} className={pathname === link.href ? "sub-nav-link active" : "sub-nav-link"}>{link.label}</Link>)}</nav>;
}
