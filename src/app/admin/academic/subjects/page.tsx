import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { AcademicManager } from "@/components/academic-manager";

export default async function Subjects() {
  const user = await requireUser(["ADMIN"]);
  const [departments, subjects] = await Promise.all([
    prisma.department.findMany({ where: { institutionId: user.institutionId }, orderBy: { code: "asc" } }),
    prisma.subject.findMany({ where: { department: { institutionId: user.institutionId } }, include: { department: true } }),
  ]);
  const options = departments.map(({ id, name }) => ({ id, name }));
  const categories = ["Core", "Elective", "Multidisciplinary", "Practical"].map(name => ({ id: name.toUpperCase(), name }));
  return <AcademicManager module="subject" title="Subjects" description="Maintain the subject catalogue with credits and categories."
    fields={[{ key: "departmentId", label: "Department", options, fixed: true }, { key: "code", label: "Code" }, { key: "name", label: "Subject name" }, { key: "category", label: "Category", options: categories, initial: "CORE" }, { key: "credits", label: "Credits", type: "number", min: 1 }]}
    columns={["Code", "Subject name", "Department", "Category", "Credits"]} filter={{ label: "Department", options }}
    rows={subjects.map(({ id, code, name, departmentId, department, category, credits }) => ({ id, label: name, values: { code, name, departmentId, category, credits }, cells: [code, name, department.name, categories.find(option => option.id === category)?.name ?? category, credits], group: departmentId }))} />;
}
