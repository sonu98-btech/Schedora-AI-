import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { AdminHeader, AdminDialog, AdminTable } from "@/components/admin-management";
import { PersonForm } from "@/components/person-form";
import { PersonRowActions } from "@/components/person-row-actions";

export default async function People() {
  const admin = await requireUser(["ADMIN"]);
  const [departments, programs, sections, users] = await Promise.all([
    prisma.department.findMany({ where: { institutionId: admin.institutionId } }),
    prisma.program.findMany({ where: { department: { institutionId: admin.institutionId } } }),
    prisma.section.findMany({ where: { program: { department: { institutionId: admin.institutionId } } }, include: { program: true } }),
    prisma.user.findMany({ where: { institutionId: admin.institutionId }, select: { id: true, name: true, email: true, role: true, department: { select: { code: true } } }, orderBy: [{ createdAt: "desc" }, { id: "asc" }] }),
  ]);
  return <>
    <AdminHeader eyebrow="ADMINISTRATION" title="People & accounts" description="Manage institutional accounts and their academic profiles.">
      <AdminDialog title="Create account"><PersonForm departments={departments} programs={programs} sections={sections.map(s => ({ id: s.id, name: `${s.program.code} · Sem ${s.semesterNumber} · ${s.name}` }))} /></AdminDialog>
    </AdminHeader>
    <AdminTable title="Recent accounts" columns={["Name", "Email", "Role", "Department"]} filterLabel="Role" rows={users.map(u => ({ id: u.id, group: u.role, cells: [u.name, u.email, u.role, u.department?.code || "Institution"], actions: <PersonRowActions person={{ id: u.id, name: u.name, email: u.email }} /> }))} />
  </>;
}
