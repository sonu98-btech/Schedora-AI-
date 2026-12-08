import { prisma } from "@/lib/prisma";
import { Heading, Panel } from "@/components/heading";
import { AdminHeader, AdminTable } from "@/components/admin-management";
import { PaginatedContent } from "@/components/pagination";
import { DownloadPdfButton, type PdfParams } from "@/components/timetable/download-pdf-button";
import type { Role } from "@prisma/client";

type Viewer = { id: string; role: Role; departmentId: string | null; institutionId: string };

export async function TimetableView({ user }: { user: Viewer }) {
  const published = await prisma.timetable.findMany({
    where: { status: "PUBLISHED", session: { institutionId: user.institutionId, active: true } },
    orderBy: { publishedAt: "desc" },
    include: {
      session: true,
      entries: {
        include: {
          room: true,
          slot: true,
          offering: {
            include: {
              subject: true,
              department: true,
              section: { include: { program: true } },
              allocations: { include: { faculty: { include: { user: true } } } },
              enrollments: { where: { status: "CONFIRMED" }, include: { student: { select: { userId: true, section: { include: { program: true } } } } } },
            },
          },
        },
      },
    },
  });
  const faculty = user.role === "FACULTY" ? await prisma.faculty.findUnique({ where: { userId: user.id } }) : null;
  const days = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  return <>
    {user.role === "HOD"
      ? <AdminHeader eyebrow="DEPARTMENT WORKSPACE" title="Department timetable" description="View and download your department’s published schedules." />
      : user.role === "FACULTY" || user.role === "STUDENT"
      ? <AdminHeader eyebrow={`${user.role} WORKSPACE`} title="Weekly timetable" description="View and download your published class schedule." />
      : <Heading eyebrow="ACADEMIC SCHEDULE" title="Weekly timetable" description="Published classes for your academic session." />}
    {published.length > 0 && <PaginatedContent label="Published timetables">{published.map(t => {
      const entries = t.entries.filter(e => user.role === "ADMIN" || (user.role === "HOD" && e.offering.departmentId === user.departmentId) || (user.role === "FACULTY" && e.offering.allocations.some(a => a.facultyId === faculty?.id)) || (user.role === "STUDENT" && e.offering.enrollments.some(r => r.student.userId === user.id))).sort((a, b) => a.slot.day - b.slot.day || a.slot.start.localeCompare(b.slot.start));
      const view = user.role === "FACULTY" ? "faculty" : user.role === "HOD" ? "department" : "student";
      const pdfParams: PdfParams = { timetableId: t.id, view, departmentId: user.departmentId || undefined };
      if (user.role === "HOD" || user.role === "FACULTY" || user.role === "STUDENT") return <section key={t.id}>
        <AdminHeader eyebrow="PUBLISHED TIMETABLE" title={t.session.name} description={`Version ${t.version}`}>
          <DownloadPdfButton params={pdfParams} />
        </AdminHeader>
        <AdminTable title="Scheduled classes" heading columns={["Day", "Time", "Code", "Subject", "Room", "Faculty"]} filterLabel="Day" quickGroups={{ allLabel: "All days", options: days.slice(1, 6) }}
          rows={entries.map(e => ({ id: e.id, group: days[e.slot.day], cells: [days[e.slot.day], `${e.slot.start}–${e.slot.end}`, e.offering.subject.code, e.offering.subject.name, `${e.room.building} / ${e.room.number}`, e.offering.allocations.map(a => a.faculty.user.name).join(", ")] }))} />
      </section>;
      return <Panel key={t.id} title={`${t.session.name} · Version ${t.version}`}>
        <DownloadPdfButton params={pdfParams} />
        <PaginatedContent className="schedule-grid" label={`${t.session.name} scheduled classes`}>{entries.map(e => <article key={e.id} className="schedule-item"><span className="eyebrow">{days[e.slot.day]} · {e.slot.start}–{e.slot.end}</span><h3>{e.offering.subject.name}</h3><p>{e.offering.subject.code} · {e.room.building} / {e.room.number}</p><small>{e.offering.allocations.map(a => a.faculty.user.name).join(", ")}</small></article>)}</PaginatedContent>
        {!entries.length && <p className="muted">No classes in this timetable for your account.</p>}
      </Panel>;
    })}</PaginatedContent>}
    {!published.length && <Panel title="No published timetable"><p className="muted">A timetable will appear here after it has been generated and published.</p></Panel>}
  </>;
}
