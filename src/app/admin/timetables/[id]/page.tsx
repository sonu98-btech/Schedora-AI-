import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { Heading, Panel } from "@/components/heading";
import { DownloadPdfButton, type PdfParams } from "@/components/timetable/download-pdf-button";
import { reportViews, type ReportView } from "@/lib/timetable-report";
import { TimetableWebGrid } from "@/components/timetable-web-grid";
import { SearchableSelect } from "@/components/searchable-select";
import { ProgramTimetableSelector } from "@/components/timetable/program-selector";

const validViews = new Set<string>(reportViews.map(v => v.view));

type Option = { id: string; name: string };

const viewDetails: Record<ReportView, { label: string; description: string }> = {
  list: { label: "All classes", description: "See every scheduled class in time order." },
  faculty: { label: "By faculty", description: "Choose a teacher to see their weekly schedule." },
  room: { label: "By room", description: "Choose a room to see which classes use it." },
  program: { label: "By program", description: "Choose a program to see its class schedule." },
};

function optionMap(options: Option[]) {
  return Array.from(new Map(options.map(option => [option.id, option])).values()).sort((a, b) => a.name.localeCompare(b.name));
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ view?: string; selection?: string; sectionId?: string }> }) {
  const admin = await requireUser(["ADMIN"]);
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const view: ReportView = query.view && validViews.has(query.view) ? query.view as ReportView : "faculty";
  const timetable = await prisma.timetable.findFirst({
    where: { id, session: { institutionId: admin.institutionId } },
    include: {
      session: true,
      entries: {
        include: {
          slot: true,
          room: true,
          offering: {
            include: {
              subject: true,
              department: true,
              section: { include: { program: true } },
              allocations: { include: { faculty: { include: { user: true } } } },
              enrollments: { where: { status: "CONFIRMED" }, include: { student: { include: { section: { include: { program: true } } } } } },
            },
          },
        },
      },
    },
  });

  if (!timetable) return <><Heading eyebrow="REVIEW & PUBLISH" title="Timetable not found" /><Panel title="Unavailable"><p className="muted">This timetable does not belong to your institution.</p><Link className="text-link" href="/admin/timetables">Back to timetables</Link></Panel></>;
  const sessionSlots = await prisma.timeSlot.findMany({ where: { sessionId: timetable.sessionId }, orderBy: [{ period: "asc" }, { start: "asc" }] });

  const facultyOptions = optionMap(timetable.entries.flatMap(entry => entry.offering.allocations.map(allocation => ({ id: allocation.facultyId, name: allocation.faculty.user.name }))));
  const roomOptions = optionMap(timetable.entries.map(entry => ({ id: entry.roomId, name: `${entry.room.building} / ${entry.room.number}` })));
  const programOptions = optionMap(timetable.entries.flatMap(entry => {
    const groups = entry.offering.section ? [entry.offering.section.program] : entry.offering.enrollments.map(enrollment => enrollment.student.section.program);
    return groups.map(program => ({ id: program.id, name: `${program.name} (${program.code})` }));
  }));
  const sectionOptions = view === "program" && query.selection
    ? optionMap(timetable.entries.flatMap(entry => {
      const sections = entry.offering.section ? [entry.offering.section] : entry.offering.enrollments.map(enrollment => enrollment.student.section);
      return sections.filter(section => section.programId === query.selection).map(section => ({ id: section.id, name: `Semester ${section.semesterNumber} · Section ${section.name} · ${section.batch}` }));
    }))
    : [];
  const sectionsByProgram = Object.fromEntries(programOptions.map(program => [program.id, optionMap(timetable.entries.flatMap(entry => {
    const sections = entry.offering.section ? [entry.offering.section] : entry.offering.enrollments.map(enrollment => enrollment.student.section);
    return sections.filter(section => section.programId === program.id).map(section => ({ id: section.id, name: `Semester ${section.semesterNumber} · Section ${section.name} · ${section.batch}` }));
  }))]));
  const options = view === "faculty" ? facultyOptions : view === "room" ? roomOptions : view === "program" ? programOptions : [];
  const selectedOption = options.find(option => option.id === query.selection);
  const selectedId = selectedOption?.id;
  const selectedSection = sectionOptions.find(option => option.id === query.sectionId);
  const programIdForEntry = (entry: typeof timetable.entries[number]) => entry.offering.section?.program.id || entry.offering.enrollments[0]?.student.section.program.id;
  const sectionIdsForEntry = (entry: typeof timetable.entries[number]) => entry.offering.section ? [entry.offering.section.id] : entry.offering.enrollments.map(enrollment => enrollment.student.section.id);
  const programNeedsSection = view === "program" && Boolean(selectedId && (sectionsByProgram[selectedId]?.length || 0) > 0);
  const filteredEntries = selectedId && (!programNeedsSection || Boolean(selectedSection)) ? timetable.entries.filter(entry => {
    if (view === "faculty" && selectedId) return entry.offering.allocations.some(allocation => allocation.facultyId === selectedId);
    if (view === "room" && selectedId) return entry.roomId === selectedId;
    if (view === "program" && selectedId && programIdForEntry(entry) !== selectedId) return false;
    if (view === "program" && selectedSection?.id && !sectionIdsForEntry(entry).includes(selectedSection.id)) return false;
    return true;
  }) : [];

  const pdfView = view === "room" ? "classroom" : view === "faculty" ? "faculty" : view === "program" ? "program" : null;
  const pdfParams: PdfParams | null = pdfView && selectedId && (!programNeedsSection || selectedSection) ? { timetableId: id, view: pdfView, roomId: pdfView === "classroom" ? selectedId : undefined, facultyId: pdfView === "faculty" ? selectedId : undefined, programId: pdfView === "program" ? selectedId : undefined, sectionId: pdfView === "program" ? selectedSection?.id : undefined } : null;
  const title = selectedOption ? `${viewDetails[view].label}: ${selectedOption.name}${selectedSection ? ` · ${selectedSection.name}` : ""}` : viewDetails[view].label;

  return <>
    <Heading eyebrow="REVIEW & PUBLISH" title="Generated timetable" description="Choose one simple view below to explore this timetable." />
    <div className="timetable-view-cards">
      {(["faculty", "room", "program"] as ReportView[]).map(item => <Link key={item} className={`timetable-view-card ${item === view ? "active" : ""}`} href={`/admin/timetables/${id}?view=${item}`}>
        <span className="eyebrow">VIEW</span><strong>{viewDetails[item].label}</strong><span>{viewDetails[item].description}</span>
      </Link>)}
    </div>
    <Panel title={title}>
      <div className="timetable-view-toolbar">
        <form method="get" className={`timetable-selector ${view === "program" ? "program-selector" : ""}`}>
          <input type="hidden" name="view" value={view} />
          {view === "program" ? <ProgramTimetableSelector programs={programOptions} sectionsByProgram={sectionsByProgram} selectedProgramId={selectedId} selectedSectionId={selectedSection?.id} /> : <>
            <SearchableSelect name="selection" label={`Select ${view === "faculty" ? "faculty" : view === "room" ? "room" : "view"}`} placeholder={`Search ${view === "faculty" ? "faculty" : view === "room" ? "room" : "view"}...`} options={options} selectedId={selectedId} disabled={!options.length} />
            <button className="button" type="submit">Show timetable</button>
          </>}
        </form>
        {pdfParams && <DownloadPdfButton params={pdfParams} />}
      </div>
      <p className="muted">{selectedOption ? `Showing ${selectedOption.name}${selectedSection ? ` · ${selectedSection.name}` : ""}.` : `Select a ${view === "faculty" ? "faculty member" : view === "room" ? "room" : "program"} to view its timetable.`} {selectedOption && `${timetable.status} · ${filteredEntries.length} scheduled sessions`}</p>
      <TimetableWebGrid view={view} entries={filteredEntries.map(entry => ({ day: entry.slot.day, period: entry.slot.period, subjectCode: entry.offering.subject.code, subjectName: entry.offering.subject.name, room: `${entry.room.building} / ${entry.room.number}`, faculty: entry.offering.allocations.map(allocation => allocation.faculty.user.name).join(", "), program: entry.offering.section ? `${entry.offering.section.program.name} · Sem ${entry.offering.section.semesterNumber} · ${entry.offering.section.name}` : "Institution wide", category: entry.offering.subject.category }))} slots={sessionSlots.map(slot => ({ day: slot.day, period: slot.period, start: slot.start, end: slot.end, isBreak: slot.isBreak }))} />
      {!filteredEntries.length && <p className="muted">No classes have been scheduled for this selection.</p>}
    </Panel>
    <Link className="text-link" href="/admin/timetables">← Back to all timetables</Link>
  </>;
}
