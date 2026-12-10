import Link from "next/link";
import { requireUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { updateGenerationSettings } from "@/lib/actions";
import { AdminHeader, AdminDialogForm } from "@/components/admin-management";

export default async function AdvancedGenerationSettings({ searchParams }: { searchParams: Promise<{ sessionId?: string }> }) {
  const admin = await requireUser(["ADMIN"]);
  const { sessionId } = await searchParams;
  const [sessions, selectedSession] = await Promise.all([
    prisma.academicSession.findMany({ where: { institutionId: admin.institutionId }, orderBy: { startDate: "desc" } }),
    sessionId ? prisma.academicSession.findFirst({ where: { id: sessionId, institutionId: admin.institutionId } }) : null,
  ]);
  const activeSession = selectedSession || sessions[0] || null;
  const offerings = activeSession ? await prisma.courseOffering.findMany({
    where: { sessionId: activeSession.id, session: { institutionId: admin.institutionId } },
    include: { subject: true, section: { include: { program: true } } },
    orderBy: [{ subject: { code: "asc" } }, { sectionId: "asc" }, { id: "asc" }],
  }) : [];

  return <>
    <AdminHeader eyebrow="AI SCHEDULING" title="Advanced generation settings" description="Set how many lectures each course offering should have in the selected academic week.">
      <Link className="button secondary" href="/admin/generate">Back to generator</Link>
    </AdminHeader>
    <section className="panel generation-session-panel">
      <div className="generation-section-heading"><div><span className="eyebrow">STEP 1</span><h2>Choose an academic session</h2><p className="muted">Load the course offerings you want to configure.</p></div></div>
      <form method="get" className="generation-settings-session">
        <label>Academic session<select name="sessionId" defaultValue={activeSession?.id || ""} required>
          <option value="">Select academic session</option>
          {sessions.map(session => <option key={session.id} value={session.id}>{session.name}</option>)}
        </select></label>
        <button className="button">Load course offerings</button>
      </form>
    </section>
    {activeSession && <section className="panel">
      <div className="generation-settings-toolbar"><div className="generation-section-heading"><span className="eyebrow">STEP 2</span><h2>Weekly lecture requirements</h2><p className="muted">{activeSession.name} · Set how often each offering meets during the week.</p></div><div className="generation-settings-summary"><strong>{offerings.length}</strong><span>course offerings</span></div></div>
      {offerings.length ? <AdminDialogForm action={updateGenerationSettings}>
        <input type="hidden" name="sessionId" value={activeSession.id} />
        <div className="generation-settings-table" role="table" aria-label="Weekly lecture requirements">
          <div className="generation-settings-table-head" role="row"><span>Course offering</span><span>Section / audience</span><span>Lectures / week</span></div>
          {offerings.map(offering => <label className="generation-setting-row" key={offering.id}>
            <span className="generation-setting-subject"><strong>{offering.subject.code}</strong><span>{offering.subject.name}</span></span>
            <span className="generation-setting-audience">{offering.section ? `${offering.section.program.code} · Sem ${offering.section.semesterNumber} · Section ${offering.section.name}` : "Institution-wide / elective"}</span>
            <input name={`weeklySessions:${offering.id}`} type="number" min="1" max="7" defaultValue={offering.weeklySessions} required aria-label={`Lectures per week for ${offering.subject.code}`} />
          </label>)}
        </div>
        <div className="generation-settings-footer"><p className="muted">Changes apply to the next timetable generation for this session.</p><button className="button">Save lecture requirements</button></div>
      </AdminDialogForm> : <p className="muted">No course offerings exist for this session.</p>}
    </section>}
  </>;
}
