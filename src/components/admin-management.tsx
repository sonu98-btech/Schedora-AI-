"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Heading } from "@/components/heading";
import { Pagination, usePagination } from "@/components/pagination";

export function AdminHeader({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: ReactNode }) {
  return <header className="panel department-intro"><Heading eyebrow={eyebrow} title={title} description={description} />{children && <div className="admin-header-actions">{children}</div>}</header>;
}

export function AdminDialog({ title, children, secondary = false, icon }: { title: string; children: ReactNode; secondary?: boolean; icon?: "edit" | "delete" }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  return <>
    <button type="button" className={icon ? (icon === "delete" ? "department-delete" : undefined) : `button${secondary ? " secondary" : ""}`} aria-label={icon ? title : undefined} title={icon ? title : undefined} onClick={() => dialog.current?.showModal()}>{icon ? <svg aria-hidden="true" viewBox="0 0 24 24"><path d={icon === "edit" ? "m16 4 4 4M4 20l4-1L21 6l-4-4L4 15z" : "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"} /></svg> : title}</button>
    <dialog ref={dialog} className="panel department-dialog admin-dialog" aria-labelledby={id}>
      <div className="admin-header-actions admin-dialog-heading"><h2 id={id}>{title}</h2><button type="button" className="button small secondary" onClick={() => dialog.current?.close()}>Close</button></div>
      {children}
    </dialog>
  </>;
}

export function AdminDialogForm({ action, children }: { action: (data: FormData) => Promise<void>; children: ReactNode }) {
  const form = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return <form ref={form} className="form-grid" onSubmit={async event => {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      await action(data);
      form.current?.reset();
      form.current?.closest("dialog")?.close();
    } catch (error) { setError(error instanceof Error ? error.message : "Could not complete this action. Check the form values and try again."); } finally { setPending(false); }
  }} onReset={() => setError("")}>
    <fieldset className="admin-dialog-fields" disabled={pending}>{children}</fieldset>
    {pending && <p role="status">Saving…</p>}
    {error && <p role="alert" className="department-dialog-error">{error}</p>}
  </form>;
}

export function AdminTable({ title, columns, filterLabel, rows, heading = false, tableClassName = "", quickGroups }: { title: string; columns: string[]; filterLabel: string; heading?: boolean; tableClassName?: string; quickGroups?: { allLabel: string; options: string[] }; rows: { id: string; cells: (string | number)[]; group: string; actions?: ReactNode }[] }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const groups = [...new Set([...(quickGroups?.options ?? []), ...rows.map(row => row.group).sort((a, b) => a.localeCompare(b))])];
  const visible = rows.filter(row => (!groups.includes(group) || row.group === group) && row.cells.some(cell => String(cell).toLowerCase().includes(query.trim().toLowerCase())));
  const hasActions = rows.some(row => row.actions != null);
  const pagination = usePagination(visible);
  return <section className="panel" aria-label={title}>
    {heading && <h2>{title}</h2>}
    {quickGroups && <div className="admin-header-actions" role="group" aria-label={`View by ${filterLabel.toLowerCase()}`}>
      {["", ...quickGroups.options].map(option => <button key={option} type="button" className={`button small${group === option ? "" : " secondary"}`} aria-pressed={group === option} onClick={() => { setGroup(option); pagination.setPage(1); }}>{option || quickGroups.allLabel}</button>)}
    </div>}
    <div className="form-grid department-filters" role="group" aria-label={`${title} filters`} onChange={() => pagination.setPage(1)}>
      <label>Search<input type="search" placeholder={`Search ${title.toLowerCase()}`} value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>{filterLabel}<select value={groups.includes(group) ? group : ""} onChange={event => setGroup(event.target.value)}><option value="">All</option>{groups.map(item => <option key={item}>{item}</option>)}</select></label>
      <button type="button" className="button secondary" disabled={!query && !group} onClick={() => { setQuery(""); setGroup(""); pagination.setPage(1); }}>Clear filters</button>
    </div>
    <div className="table-scroll"><table className={`department-table${hasActions ? " has-actions" : " admin-table-no-actions"} ${tableClassName}`}>
      <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}{hasActions && <th scope="col">Actions</th>}</tr></thead>
      <tbody>{pagination.items.map(row => <tr key={row.id}>{row.cells.map((cell, index) => index === 0 ? <th key={index} scope="row">{cell}</th> : <td key={index}>{cell}</td>)}{hasActions && <td><div className="admin-header-actions admin-table-actions">{row.actions}</div></td>}</tr>)}
        {!visible.length && <tr><td colSpan={columns.length + Number(hasActions)}>{rows.length ? "No records match these filters." : `No ${title.toLowerCase()} yet.`}</td></tr>}
      </tbody>
    </table></div>
    <Pagination {...pagination} label={title} />
  </section>;
}
