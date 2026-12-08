"use client";

import { useMemo, useState } from "react";
import { SearchableSelect } from "@/components/searchable-select";

type Option = { id: string; name: string };

export function ProgramTimetableSelector({ programs, sectionsByProgram, selectedProgramId = "", selectedSectionId = "" }: { programs: Option[]; sectionsByProgram: Record<string, Option[]>; selectedProgramId?: string; selectedSectionId?: string }) {
  const [programId, setProgramId] = useState(selectedProgramId);
  const sections = useMemo(() => sectionsByProgram[programId] || [], [programId, sectionsByProgram]);
  const [sectionId, setSectionId] = useState(selectedSectionId);

  function selectProgram(id: string) {
    setProgramId(id);
    setSectionId("");
  }

  return <>
    <SearchableSelect name="selection" label="Select program" placeholder="Search program..." options={programs} selectedId={programId} disabled={!programs.length} onChange={selectProgram} />
    {sections.length > 0 && <SearchableSelect name="sectionId" label="Select section" placeholder="Search section..." options={sections} selectedId={sectionId} required onChange={setSectionId} />}
    <button className="button" type="submit" disabled={!programId || (sections.length > 0 && !sectionId)}>Show timetable</button>
  </>;
}
