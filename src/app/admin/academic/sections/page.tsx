import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { AcademicManager } from "@/components/academic-manager";

export default async function Sections() {
  const user = await requireUser(["ADMIN"]);
  const [programs, sections] = await Promise.all([
    prisma.program.findMany({ where: { department: { institutionId: user.institutionId } }, include: { department: true } }),
    prisma.section.findMany({ where: { program: { department: { institutionId: user.institutionId } } }, include: { program: true } }),
  ]);
  const options = programs.map(({ id, code, name }) => ({ id, name: `${code} — ${name}` }));
  return <AcademicManager module="section" title="Sections" description="Group students by semester, section, and batch."
    fields={[{ key: "programId", label: "Program", options, fixed: true }, { key: "semesterNumber", label: "Semester number", type: "number", min: 1 }, { key: "name", label: "Section name" }, { key: "batch", label: "Batch" }]}
    columns={["Section", "Program", "Semester", "Batch"]} filter={{ label: "Program", options }}
    rows={sections.map(({ id, name, programId, program, semesterNumber, batch }) => ({ id, label: `${program.code} section ${name}`, values: { name, programId, semesterNumber, batch }, cells: [name, program.code, semesterNumber, batch], group: programId }))} />;
}
