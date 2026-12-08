"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { addSession, type SessionFormState } from "@/lib/actions";

const initialState: SessionFormState = { error: "", success: "" };

function Submit() {
  const { pending } = useFormStatus();
  return <button className="button" disabled={pending}>{pending ? "Adding…" : "Add session"}</button>;
}

export function SessionForm() {
  const [state, action] = useActionState(addSession, initialState);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const firstValidEnd = start ? new Date(Date.parse(`${start}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10) : undefined;
  return <form action={action} className="form-grid">
    <label>Name<input name="name" required placeholder="2026–27 · Autumn" /></label>
    <label>Start (day / month / year)<input name="startDate" type="date" required value={start} onChange={event => setStart(event.target.value)} /></label>
    <label>End (day / month / year)<input name="endDate" type="date" required min={firstValidEnd} value={end} onChange={event => setEnd(event.target.value)} /></label>
    {start && end && <p className="form-message muted">Selected: {start} → {end}. August to December in the same year is allowed.</p>}
    <Submit />
    {state.error && <p className="form-message error" role="alert">{state.error}</p>}
    {state.success && <p className="form-message success" role="status">{state.success}</p>}
  </form>;
}
