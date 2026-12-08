import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { AddDepartmentDialog } from "@/components/add-department-dialog";
import { DepartmentTable } from "@/components/department-table";
import { Heading } from "@/components/heading";

export default async function Departments() {
  const user = await requireUser(["ADMIN"]);
  const departments = await prisma.department.findMany({ where: { institutionId: user.institutionId }, orderBy: { code: "asc" }, select: { id: true, code: true, name: true } });
  return <>
    <header className="panel department-intro">
      <Heading eyebrow="ACADEMIC SETUP" title="Departments" description="Create the departments that own programs, subjects, and faculty." />
      <AddDepartmentDialog />
    </header>
    <DepartmentTable departments={departments} />
  </>;
}
