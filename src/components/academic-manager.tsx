"use client";

import { useRef, useState } from "react";
import { Heading } from "@/components/heading";
import { Pagination, usePagination } from "@/components/pagination";
import { saveAcademicRecord, type AcademicModule } from "@/lib/academic-management";

type Field = { key: string; label: string; type?: "number" | "date"; min?: number; initial?: string; options?: { id: string; name: string }[]; fixed?: boolean };
type Row = { id: string; label: string; values: Record<string, string | number>; cells: (string | number)[]; group?: string };

export function AcademicManager({ module, title, description, fields, columns, rows, filter }: {
  module: AcademicModule; title: string; description: string; fields: Field[]; columns: string[]; rows: Row[];
  filter: { label: string; options: { id: string; name: string }[] };
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [mode, setMode] = useState<"add" | "edit" | "delete">("add");
  const [selected, setSelected] = useState<Row>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const visible = rows.filter(row => (!group || row.group === group) && row.cells.some(cell => String(cell).toLowerCase().includes(query.trim().toLowerCase())));
  const pagination = usePagination(visible);
  const open = (next: typeof mode, row?: Row) => {
    setMode(next);
    setSelected(row);
    setError("");
    dialog.current?.showModal();
  };
  const caption = `${mode === "add" ? "Add" : mode === "edit" ? "Edit" : "Delete"} ${module === "session" ? "academic session" : module}`;
  return <>
    <header className="panel department-intro">
      <Heading eyebrow="ACADEMIC SETUP" title={title} description={description} />
      <button type="button" className="button" onClick={() => open("add")}>Add {module === "session" ? "academic session" : module}</button>
    </header>
    <section className="panel" aria-label={title}>
      <div className="form-grid department-filters" role="group" aria-label={`${title} filters`} onChange={() => pagination.setPage(1)}>
        <label>Search<input type="search" placeholder={`Search ${title.toLowerCase()}`} value={query} onChange={event => setQuery(event.target.value)} /></label>
        <label>{filter.label}<select value={group} onChange={event => setGroup(event.target.value)}><option value="">All</option>{filter.options.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}</select></label>
        <button type="button" className="button secondary" disabled={!query && !group} onClick={() => { setQuery(""); setGroup(""); pagination.setPage(1); }}>Clear filters</button>
      </div>
      <div className="table-scroll"><table className="department-table">
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}<th scope="col">Actions</th></tr></thead>
        <tbody>{pagination.items.map(row => <tr key={row.id}>
          {row.cells.map((cell, index) => index === 0 ? <th key={index} scope="row">{cell}</th> : <td key={index}>{cell}</td>)}
          <td><div className="department-row-actions">
            <button type="button" aria-label={`Edit ${row.label}`} title="Edit" onClick={() => open("edit", row)}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m16 4 4 4M4 20l4-1L21 6l-4-4L4 15z" /></svg></button>
            <button type="button" className="department-delete" aria-label={`Delete ${row.label}`} title="Delete" onClick={() => open("delete", row)}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" /></svg></button>
          </div></td>
        </tr>)}{!visible.length && <tr><td colSpan={columns.length + 1}>{rows.length ? "No records match these filters." : "No records yet."}</td></tr>}</tbody>
      </table></div>
      <Pagination {...pagination} label={title} />
    </section>
    <dialog ref={dialog} className="panel department-dialog" aria-labelledby="academic-record-title" onCancel={event => { if (pending) event.preventDefault(); }} onClose={() => dialog.current?.querySelector("form")?.reset()}>
      <div className="department-dialog-heading"><p className="eyebrow">Academic setup</p><h2 id="academic-record-title">{caption}</h2></div>
      <form key={`${mode}-${selected?.id ?? "new"}`} onSubmit={async event => {
        event.preventDefault();
        const data = mode === "delete" ? null : new FormData(event.currentTarget);
        setPending(true);
        setError("");
        try {
          const message = await saveAcademicRecord(module, selected?.id ?? null, data);
          if (message) setError(message);
          else dialog.current?.close();
        } catch { setError("Something went wrong. Please try again."); }
        finally { setPending(false); }
      }} onReset={() => setError("")}>
        {mode === "delete" ? <p>Delete <strong>{selected?.label}</strong>? This cannot be undone.</p> : fields.map(field => {
          const value = selected?.values[field.key] ?? field.initial ?? "";
          const fixed = mode === "edit" && field.fixed;
          return <label key={field.key}>{field.label}{field.options ? <>
            <select name={fixed ? undefined : field.key} defaultValue={value} disabled={fixed} required><option value="">Select {field.label.toLowerCase()}</option>{field.options.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}</select>
            {fixed && <input type="hidden" name={field.key} value={value} />}
          </> : <input name={field.key} type={field.type ?? "text"} min={field.min} maxLength={field.type ? undefined : 150} defaultValue={value} required />}</label>;
        })}
        {error && <p className="department-dialog-error" role="alert">{error}</p>}
        <div className="department-dialog-actions">
          <button type="button" className="button secondary" disabled={pending} onClick={event => { event.currentTarget.form?.reset(); dialog.current?.close(); }}>Cancel</button>
          <button type="submit" className={`button${mode === "delete" ? " danger-button" : ""}`} disabled={pending}>{pending ? "Working…" : mode === "edit" ? "Save changes" : caption}</button>
        </div>
      </form>
    </dialog>
  </>;
}
