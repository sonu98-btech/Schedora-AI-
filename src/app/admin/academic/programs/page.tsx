import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { AcademicManager } from "@/components/academic-manager";

export default async function Programs() {
  const user = await requireUser(["ADMIN"]);
  const [departments, programs] = await Promise.all([
    prisma.department.findMany({ where: { institutionId: user.institutionId }, orderBy: { code: "asc" } }),
    prisma.program.findMany({ where: { department: { institutionId: user.institutionId } }, include: { department: true } }),
  ]);
  const options = departments.map(({ id, name }) => ({ id, name }));
  return <AcademicManager module="program" title="Programs" description="Define degree programs and how many semesters they span."
    fields={[{ key: "name", label: "Program name" }, { key: "code", label: "Code" }, { key: "departmentId", label: "Department", options, fixed: true }, { key: "totalSemesters", label: "Total semesters", type: "number", min: 1, initial: "8" }]}
    columns={["Code", "Program name", "Department", "Semesters"]} filter={{ label: "Department", options }}
    rows={programs.map(({ id, code, name, departmentId, department, totalSemesters }) => ({ id, label: name, values: { code, name, departmentId, totalSemesters }, cells: [code, name, department.name, totalSemesters], group: departmentId }))} />;
}
