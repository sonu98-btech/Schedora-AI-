"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { addDepartment } from "@/lib/actions";

function DialogButtons({ close }: { close: () => void }) {
  const { pending } = useFormStatus();
  return <div className="department-dialog-actions">
    <button type="button" className="button secondary" onClick={close} disabled={pending}>Cancel</button>
    <button type="submit" className="button" disabled={pending}>{pending ? "Adding…" : "Add department"}</button>
  </div>;
}

export function AddDepartmentDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");

  return <>
    <button type="button" className="button" onClick={() => {
      dialog.current?.showModal();
      heading.current?.focus();
    }}>Add department</button>
    <dialog ref={dialog} className="panel department-dialog" aria-labelledby="add-department-title" onClose={() => {
      form.current?.reset();
      setError("");
    }}>
      <div ref={heading} className="department-dialog-heading" tabIndex={-1}>
        <p className="eyebrow">Academic setup</p>
        <h2 id="add-department-title">Add department</h2>
        <p className="muted">Enter a name and a unique short code for the department.</p>
      </div>
      <form ref={form} action={async (data) => {
        setError("");
        try {
          await addDepartment(data);
          dialog.current?.close();
        } catch {
          setError("Could not add the department. Check that the code is unique and try again.");
        }
      }}>
        <label>Department name<input name="name" required maxLength={150} placeholder="e.g. Computer Science" /></label>
        <label>Department code<input name="code" required minLength={2} maxLength={30} pattern="[A-Za-z0-9_\-]+" aria-describedby="department-code-hint" placeholder="e.g. CSE" /><small id="department-code-hint">Use 2–30 letters, numbers, underscores, or hyphens.</small></label>
        {error && <p className="department-dialog-error" role="alert">{error}</p>}
        <DialogButtons close={() => dialog.current?.close()} />
      </form>
    </dialog>
  </>;
}
