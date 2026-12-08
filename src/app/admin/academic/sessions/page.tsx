import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { AcademicManager } from "@/components/academic-manager";

export default async function Sessions() {
  const user = await requireUser(["ADMIN"]);
  const sessions = await prisma.academicSession.findMany({ where: { institutionId: user.institutionId }, orderBy: { startDate: "desc" } });
  const years = [...new Set(sessions.map(s => String(s.startDate.getUTCFullYear())))];
  return <AcademicManager module="session" title="Academic sessions" description="Set the academic years with their start and end dates."
    fields={[{ key: "name", label: "Session name" }, { key: "startDate", label: "Start date", type: "date" }, { key: "endDate", label: "End date", type: "date" }]}
    columns={["Session name", "Start date", "End date"]} filter={{ label: "Start year", options: years.map(year => ({ id: year, name: year })) }}
    rows={sessions.map(({ id, name, startDate, endDate }) => {
      const start = startDate.toISOString().slice(0, 10), end = endDate.toISOString().slice(0, 10);
      return { id, label: name, values: { name, startDate: start, endDate: end }, cells: [name, start, end], group: start.slice(0, 4) };
    })} />;
}
