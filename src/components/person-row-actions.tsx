"use client";

import { useId, useRef, useState } from "react";
import { deletePerson, updatePerson } from "@/lib/actions";

export function PersonRowActions({ person }: { person: { id: string; name: string; email: string } }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [mode, setMode] = useState<"edit" | "delete">("edit");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function open(next: typeof mode) {
    setMode(next);
    setError("");
    setShowPassword(false);
    dialog.current?.showModal();
  }

  return <div className="department-row-actions">
    <button type="button" aria-label={`Edit ${person.name}`} title="Edit account" onClick={() => open("edit")}>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m16 4 4 4M4 20l4-1L21 6l-4-4L4 15z" /></svg>
    </button>
    <button type="button" className="department-delete" aria-label={`Delete ${person.name}`} title="Delete account" onClick={() => open("delete")}>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" /></svg>
    </button>
    <dialog ref={dialog} className="panel department-dialog" aria-labelledby={title} onCancel={event => { if (pending) event.preventDefault(); }}>
      <h2 id={title}>{mode === "edit" ? "Edit account" : "Delete account"}</h2>
      <form onSubmit={async event => {
        event.preventDefault();
        setPending(true);
        setError("");
        try {
          if (mode === "edit") await updatePerson(person.id, new FormData(event.currentTarget));
          else await deletePerson(person.id);
          dialog.current?.close();
        } catch (caught) {
          setError(caught instanceof Error ? caught.message : "Could not complete this action.");
        } finally {
          setPending(false);
        }
      }}>
        {mode === "edit" ? <>
          <label>Full name<input name="name" required maxLength={150} defaultValue={person.name} /></label>
          <label>Email<input name="email" type="email" required defaultValue={person.email} /></label>
          <button type="button" className="button secondary password-toggle" onClick={() => setShowPassword(value => !value)}>{showPassword ? "Hide password" : "Password"}</button>
          {showPassword && <label>New password<small>The existing password cannot be displayed. Enter a new password to replace it.</small><input name="password" type="text" minLength={12} autoComplete="new-password" required /></label>}
        </> : <p>Delete <strong>{person.name}</strong>? This cannot be undone.</p>}
        {error && <p className="department-dialog-error" role="alert">{error}</p>}
        <div className="department-dialog-actions">
          <button type="button" className="button secondary" disabled={pending} onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit" className={`button${mode === "delete" ? " danger-button" : ""}`} disabled={pending}>{pending ? "Working…" : mode === "edit" ? "Save changes" : "Delete account"}</button>
        </div>
      </form>
    </dialog>
  </div>;
}
