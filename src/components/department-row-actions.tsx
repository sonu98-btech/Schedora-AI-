"use client";

import { useId, useRef, useState } from "react";
import { deleteDepartment, updateDepartment } from "@/lib/actions";

export function DepartmentRowActions({ department }: { department: { id: string; name: string; code: string } }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [mode, setMode] = useState<"edit" | "delete">("edit");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  function open(next: typeof mode) {
    setMode(next);
    setError("");
    dialog.current?.showModal();
  }

  return <div className="department-row-actions">
    <button type="button" aria-label={`Edit ${department.name}`} title="Edit department" onClick={() => open("edit")}>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m16 4 4 4M4 20l4-1L21 6l-4-4L4 15z" /></svg>
    </button>
    <button type="button" className="department-delete" aria-label={`Delete ${department.name}`} title="Delete department" onClick={() => open("delete")}>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" /></svg>
    </button>
    <dialog ref={dialog} className="panel department-dialog" aria-labelledby={title} onCancel={event => { if (pending) event.preventDefault(); }} onClose={() => dialog.current?.querySelector("form")?.reset()}>
      <h2 id={title}>{mode === "edit" ? "Edit department" : "Delete department"}</h2>
      <form key={mode} onSubmit={async event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setPending(true);
        setError("");
        try {
          if (mode === "edit") await updateDepartment(department.id, data);
          else await deleteDepartment(department.id);
          dialog.current?.close();
        } catch {
          setError(mode === "edit" ? "Could not save the department. Check the name and use a unique code." : "Could not delete this department. Check whether other records still reference it.");
        } finally {
          setPending(false);
        }
      }}>
        {mode === "edit" ? <>
          <label>Department name<input name="name" required maxLength={150} defaultValue={department.name} /></label>
          <label>Department code<input name="code" required minLength={2} maxLength={30} pattern="[A-Za-z0-9_\-]+" defaultValue={department.code} /></label>
        </> : <p>Delete <strong>{department.name}</strong>? This cannot be undone.</p>}
        {error && <p className="department-dialog-error" role="alert">{error}</p>}
        <div className="department-dialog-actions">
          <button type="button" className="button secondary" disabled={pending} onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit" className={`button${mode === "delete" ? " danger-button" : ""}`} disabled={pending}>{pending ? "Working…" : mode === "edit" ? "Save changes" : "Delete department"}</button>
        </div>
      </form>
    </dialog>
  </div>;
}
