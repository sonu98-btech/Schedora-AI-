"use client";

import { useState } from "react";
import { Pagination, usePagination } from "@/components/pagination";
import { DepartmentRowActions } from "@/components/department-row-actions";

export function DepartmentTable({ departments }: { departments: { id: string; code: string; name: string }[] }) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const filtered = departments.filter(department => department.name.toLowerCase().includes(name.trim().toLowerCase()) && (!code || department.code === code));
  const pagination = usePagination(filtered);

  return <section className="panel" aria-label="Departments">
    <div className="form-grid department-filters" role="group" aria-label="Department filters">
      <label>Department name<input type="search" placeholder="Search by name" value={name} onChange={event => { setName(event.target.value); pagination.setPage(1); }} /></label>
      <label>Department code<select value={code} onChange={event => { setCode(event.target.value); pagination.setPage(1); }}>
        <option value="">All codes</option>
        {departments.map(department => <option key={department.id} value={department.code}>{department.code}</option>)}
      </select></label>
      <button type="button" className="button secondary" disabled={!name && !code} onClick={() => { setName(""); setCode(""); pagination.setPage(1); }}>Clear filters</button>
    </div>
    <div className="table-scroll"><table className="department-table">
      <thead><tr><th scope="col">Code</th><th scope="col">Department name</th><th scope="col">Actions</th></tr></thead>
      <tbody>{pagination.items.map(department => <tr key={department.id}>
        <th scope="row">{department.code}</th><td>{department.name}</td><td><DepartmentRowActions department={department} /></td>
      </tr>)}{filtered.length === 0 && <tr><td colSpan={3}>{departments.length ? "No departments match these filters." : "No departments yet."}</td></tr>}</tbody>
    </table></div>
    <Pagination {...pagination} label="Departments" />
  </section>;
}
