import type { ReportView } from "@/lib/timetable-report";

type GridSlot = { day: number; period: number; start: string; end: string; isBreak: boolean };
type GridEntry = {
  day: number;
  period: number;
  subjectCode: string;
  subjectName: string;
  room: string;
  faculty: string;
  program: string;
  category: string;
};

const days = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function cellText(entry: GridEntry, view: ReportView) {
  const details = view === "faculty" ? entry.room : view === "room" ? entry.program : entry.faculty;
  return { title: `${entry.subjectCode} · ${entry.subjectName}`, details };
}

export function TimetableWebGrid({ view, entries, slots }: { view: ReportView; entries: GridEntry[]; slots: GridSlot[] }) {
  const columns = Array.from(new Map(slots.map(slot => [`${slot.period}|${slot.start}|${slot.end}`, slot])).values()).sort((a, b) => a.period - b.period || a.start.localeCompare(b.start));
  const breaks = new Set(slots.filter(slot => slot.isBreak).map(slot => `${slot.day}|${slot.period}|${slot.start}|${slot.end}`));
  const entryMap = new Map<string, GridEntry[]>();
  for (const entry of entries) {
    const key = `${entry.day}|${entry.period}`;
    entryMap.set(key, [...(entryMap.get(key) || []), entry]);
  }
  return <div className="web-timetable-scroll"><table className="web-timetable-grid"><thead><tr><th>Day</th>{columns.map(slot => <th key={`${slot.period}-${slot.start}`}>P{slot.period}<span>{slot.start}–{slot.end}</span></th>)}</tr></thead><tbody>
    {days.slice(1, 6).map((day, index) => <tr key={day}><th>{day}</th>{columns.map(slot => {
      const key = `${index + 1}|${slot.period}`;
      const cellEntries = entryMap.get(key) || [];
      const isBreak = !cellEntries.length && breaks.has(`${index + 1}|${slot.period}|${slot.start}|${slot.end}`);
      return <td key={key} className={isBreak ? "web-timetable-break" : !cellEntries.length ? "web-timetable-free" : ""}>
        {isBreak ? <strong>Lunch break</strong> : cellEntries.length ? cellEntries.map((entry, entryIndex) => { const content = cellText(entry, view); return <div className="web-timetable-entry" key={`${entry.subjectCode}-${entryIndex}`}><strong>{content.title}</strong><span>{content.details || "Unassigned"}</span>{view === "program" && <small>{entry.room}</small>}</div>; }) : <span className="web-timetable-free-label">Free period</span>}
      </td>;
    })}</tr>)}
  </tbody></table></div>;
}
