import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { addOffering } from "@/lib/actions";
import { Select } from "@/components/heading";
import { AdminHeader, AdminDialog, AdminDialogForm, AdminTable } from "@/components/admin-management";

export default async function Offerings() {
  const admin = await requireUser(["ADMIN"]);
  const [subjects, sessions, sections, faculty, offerings, programs] = await Promise.all([
    prisma.subject.findMany({ where: { department: { institutionId: admin.institutionId }, active: true } }),
    prisma.academicSession.findMany({ where: { institutionId: admin.institutionId } }),
    prisma.section.findMany({ where: { program: { department: { institutionId: admin.institutionId } } }, include: { program: true } }),
    prisma.faculty.findMany({ where: { user: { institutionId: admin.institutionId } }, include: { user: true } }),
    prisma.courseOffering.findMany({ where: { session: { institutionId: admin.institutionId } }, include: { subject: true, session: true, allocations: { include: { faculty: { include: { user: true } } } }, _count: { select: { enrollments: true } } } }),
    prisma.program.findMany({ where: { department: { institutionId: admin.institutionId } } }),
  ]);
  return <>
    <AdminHeader eyebrow="ACADEMIC CATALOG" title="Course offerings" description="Assign faculty and set weekly teaching requirements.">
      <AdminDialog title="Create offering"><AdminDialogForm action={addOffering}>
        <Select name="subjectId" label="Subject" options={subjects.map(s => ({ id: s.id, name: `${s.code} · ${s.name}` }))} />
        <Select name="sessionId" label="Session" options={sessions} />
        <Select name="sectionId" label="Section (optional for electives)" options={sections.map(s => ({ id: s.id, name: `${s.program.code} · Sem ${s.semesterNumber} · ${s.name}` }))} optional />
        <Select name="eligibleProgramId" label="Eligible program (electives)" options={programs} optional />
        <Select name="facultyId" label="Faculty" options={faculty.map(f => ({ id: f.id, name: f.user.name }))} />
        <label>Seats<input name="capacity" type="number" min="1" required /></label>
        <label>Sessions per week<input name="weeklySessions" type="number" min="1" defaultValue="3" required /></label>
        <label>Minutes per session<input name="durationMinutes" type="number" value="60" readOnly /></label>
        <label>Room type<select name="roomType"><option value="CLASSROOM">Classroom</option><option value="LAB">Lab</option></select></label>
        <label className="check"><input name="registrationOpen" type="checkbox" /> Open elective registration</label>
        <button className="button">Create offering</button>
      </AdminDialogForm></AdminDialog>
    </AdminHeader>
    <AdminTable title="Offerings" columns={["Subject", "Session", "Faculty", "Periods per week", "Enrolled / Seats", "Registration"]} filterLabel="Session" rows={offerings.map(o => ({ id: o.id, group: o.session.name, cells: [`${o.subject.code} · ${o.subject.name}`, o.session.name, o.allocations.map(a => a.faculty.user.name).join(", "), o.weeklySessions, `${o._count.enrollments}/${o.capacity}`, o.registrationOpen ? "Open" : "Closed"] }))} />
  </>;
}
