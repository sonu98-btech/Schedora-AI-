import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { AcademicManager } from "@/components/academic-manager";

export default async function CreditRules() {
  const user = await requireUser(["ADMIN"]);
  const [programs, sessions, rules] = await Promise.all([
    prisma.program.findMany({ where: { department: { institutionId: user.institutionId } }, include: { department: true } }),
    prisma.academicSession.findMany({ where: { institutionId: user.institutionId }, orderBy: { startDate: "desc" } }),
    prisma.creditRule.findMany({ where: { session: { institutionId: user.institutionId } }, include: { program: true, session: true } }),
  ]);
  const programOptions = programs.map(({ id, code, name }) => ({ id, name: `${code} — ${name}` }));
  const sessionOptions = sessions.map(({ id, name }) => ({ id, name }));
  return <AcademicManager module="credit rule" title="Credit limits" description="Configure the minimum and maximum credits allowed per program and session."
    fields={[{ key: "programId", label: "Program", options: programOptions }, { key: "sessionId", label: "Session", options: sessionOptions }, { key: "minimumCredits", label: "Minimum credits", type: "number", min: 0, initial: "0" }, { key: "maximumCredits", label: "Maximum credits", type: "number", min: 1 }]}
    columns={["Program", "Session", "Minimum credits", "Maximum credits"]} filter={{ label: "Program", options: programOptions }}
    rows={rules.map(({ id, programId, sessionId, program, session, minimumCredits, maximumCredits }) => ({ id, label: `${program.code} credit rule for ${session.name}`, values: { programId, sessionId, minimumCredits, maximumCredits }, cells: [program.code, session.name, minimumCredits, maximumCredits], group: programId }))} />;
}
