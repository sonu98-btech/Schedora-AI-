import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/access";
import { addRoom, addSlot, saveRoom, saveSlot, deleteResource } from "@/lib/actions";
import { Select } from "@/components/heading";
import { ResourceViews } from "@/components/resource-views";
import { AdminHeader, AdminDialog, AdminDialogForm, AdminTable } from "@/components/admin-management";

export default async function Resources() {
  const admin = await requireUser(["ADMIN"]);
  const [rooms, sessions, slots] = await Promise.all([prisma.room.findMany({ where: { institutionId: admin.institutionId } }), prisma.academicSession.findMany({ where: { institutionId: admin.institutionId } }), prisma.timeSlot.findMany({ where: { session: { institutionId: admin.institutionId } }, include: { session: true }, orderBy: [{ day: "asc" }, { period: "asc" }] })]);
  const days = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  return <>
    <AdminHeader eyebrow="SCHEDULING RESOURCES" title="Rooms & time slots" description="Manage room capacity and the periods available for scheduling.">
      <AdminDialog title="Add room"><AdminDialogForm action={addRoom}>
        <label>Number<input name="number" required /></label><label>Building<input name="building" required defaultValue="Main" /></label>
        <label>Type<select name="type"><option value="CLASSROOM">Classroom</option><option value="LAB">Lab</option></select></label>
        <label>Capacity<input name="capacity" type="number" min="1" required /></label><button className="button">Add room</button>
      </AdminDialogForm></AdminDialog>
      <AdminDialog title="Add period" secondary><AdminDialogForm action={addSlot}>
        <Select name="sessionId" label="Session" options={sessions} />
        <label>Day<select name="day">{days.slice(1).map((day, i) => <option key={day} value={i + 1}>{day}</option>)}</select></label>
        <label>Period<input name="period" type="number" min="1" required /></label>
        <label>Start<input name="start" type="time" required /></label><label>End<input name="end" type="time" required /></label>
        <p className="muted">Periods must not overlap within a session and day.</p><button className="button">Add period</button>
      </AdminDialogForm></AdminDialog>
    </AdminHeader>
    <ResourceViews
      rooms={<AdminTable title="Rooms" heading columns={["Room", "Building", "Type", "Capacity"]} filterLabel="Type" rows={rooms.map(r => ({ id: r.id, group: r.type, cells: [r.number, r.building, r.type, r.capacity], actions: <div className="department-row-actions">
        <AdminDialog icon="edit" title={`Edit room ${r.building} ${r.number}`}><AdminDialogForm action={saveRoom.bind(null, r.id)}>
          <label>Number<input name="number" defaultValue={r.number} required /></label>
          <label>Building<input name="building" defaultValue={r.building} required /></label>
          <label>Type<select name="type" defaultValue={r.type}><option value="CLASSROOM">Classroom</option><option value="LAB">Lab</option></select></label>
          <label>Capacity<input name="capacity" type="number" min="1" defaultValue={r.capacity} required /></label>
          <button className="button">Save changes</button>
        </AdminDialogForm></AdminDialog>
        <AdminDialog icon="delete" title={`Delete room ${r.building} ${r.number}`}><AdminDialogForm action={deleteResource.bind(null, "room", r.id)}>
          <p className="muted">Delete this room? Rooms used in a timetable cannot be deleted.</p><button className="button danger-button">Delete room</button>
        </AdminDialogForm></AdminDialog>
      </div> }))} />}
      periods={<AdminTable title="Periods" heading columns={["Day", "Period", "Start", "End", "Session"]} filterLabel="Session" rows={slots.map(s => ({ id: s.id, group: s.session.name, cells: [days[s.day] ?? String(s.day), s.period, s.start, s.end, s.session.name], actions: <div className="department-row-actions">
        <AdminDialog icon="edit" title={`Edit ${days[s.day]} period ${s.period} (${s.session.name})`}><AdminDialogForm action={saveSlot.bind(null, s.id)}>
          <input type="hidden" name="sessionId" value={s.sessionId} />
          <label>Day<select name="day" defaultValue={s.day}>{days.slice(1).map((day, i) => <option key={day} value={i + 1}>{day}</option>)}</select></label>
          <label>Period<input name="period" type="number" min="1" defaultValue={s.period} required /></label>
          <label>Start<input name="start" type="time" defaultValue={s.start} required /></label>
          <label>End<input name="end" type="time" defaultValue={s.end} required /></label>
          <button className="button">Save changes</button>
        </AdminDialogForm></AdminDialog>
        <AdminDialog icon="delete" title={`Delete ${days[s.day]} period ${s.period} (${s.session.name})`}><AdminDialogForm action={deleteResource.bind(null, "period", s.id)}>
          <p className="muted">Delete this period? Periods used in a timetable or faculty availability cannot be deleted.</p><button className="button danger-button">Delete period</button>
        </AdminDialogForm></AdminDialog>
      </div> }))} />}
    />
  </>;
}
