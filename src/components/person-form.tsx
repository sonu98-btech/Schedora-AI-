"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { addPerson, type PersonFormState } from "@/lib/actions";
import { Select } from "@/components/heading";

type Option = { id: string; name: string };
const initialState: PersonFormState = { error: "", success: "" };

function Submit() {
  const { pending } = useFormStatus();
  return <button className="button" disabled={pending}>{pending ? "Creating…" : "Create account"}</button>;
}

export function PersonForm({ departments, programs, sections }: { departments: Option[]; programs: Option[]; sections: Option[] }) {
  const [state, action] = useActionState(addPerson, initialState);
  const [role, setRole] = useState("FACULTY");
  return <form action={action} className="form-grid">
    <label>Role<select name="role" value={role} onChange={event => setRole(event.target.value)}><option value="FACULTY">Faculty</option><option value="HOD">Head of department</option><option value="STUDENT">Student</option></select></label>
    <label>Full name<input name="name" required /></label>
    <label>Email<input name="email" type="email" required /></label>
    <label>Login ID (email or short ID)<input name="loginId" required minLength={2} title="Letters, numbers, periods, @, +, hyphens and underscores" /></label>
    <label>Initial password (12+ characters)<input name="password" type="password" minLength={12} required /></label>
    <Select name="departmentId" label="Department" options={departments} />
    {role === "STUDENT" ? <>
      <label>Roll number<input name="rollNumber" required /></label>
      <Select name="programId" label="Program" options={programs} />
      <Select name="sectionId" label="Section" options={sections} />
    </> : <label>Employee ID<input name="employeeId" required /> </label>}
    <Submit />
    {state.error && <p className="form-message error" role="alert">{state.error}</p>}
    {state.success && <p className="form-message success" role="status">{state.success}</p>}
  </form>;
}
