"use client";

import { useMemo, useState } from "react";
import { Pagination, usePagination } from "@/components/pagination";

type Offering = {
  id: string;
  weeklySessions: number;
  subject: { code: string; name: string };
  section: { program: { code: string }; semesterNumber: number; name: string } | null;
};

export function GenerationSettingsFields({ offerings }: { offerings: Offering[] }) {
  const initialValues = useMemo(() => Object.fromEntries(offerings.map(offering => [offering.id, offering.weeklySessions])), [offerings]);
  const [values, setValues] = useState<Record<string, number>>(initialValues);
  const pagination = usePagination(offerings, 10);

  return <>
    {offerings.map(offering => <input key={offering.id} type="hidden" name={`weeklySessions:${offering.id}`} value={values[offering.id] ?? offering.weeklySessions} />)}
    <div className="generation-settings-table" role="table" aria-label="Weekly lecture requirements">
      <div className="generation-settings-table-head" role="row"><span>Course offering</span><span>Section / audience</span><span>Lectures / week</span></div>
      {pagination.items.map(offering => <label className="generation-setting-row" key={offering.id}>
        <span className="generation-setting-subject"><strong>{offering.subject.code}</strong><span>{offering.subject.name}</span></span>
        <span className="generation-setting-audience">{offering.section ? `${offering.section.program.code} · Sem ${offering.section.semesterNumber} · Section ${offering.section.name}` : "Institution-wide / elective"}</span>
        <input type="number" min="1" max="7" value={values[offering.id] ?? offering.weeklySessions} onChange={event => setValues(current => ({ ...current, [offering.id]: Number(event.target.value) }))} required aria-label={`Lectures per week for ${offering.subject.code}`} />
      </label>)}
    </div>
    <Pagination {...pagination} label="Course offerings" />
  </>;
}
