import { requireUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { setAvailability } from "@/lib/actions";
import { AdminDialog, AdminDialogForm, AdminHeader, AdminTable } from "@/components/admin-management";
const days = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const labels = new Map([["AVAILABLE", "Available"], ["PREFERRED", "Preferred"], ["UNAVAILABLE", "Unavailable"]]);

export default async function Page() {
  const user = await requireUser(["FACULTY"]);
  const [slots, faculty] = await Promise.all([
    prisma.timeSlot.findMany({ where: { session: { institutionId: user.institutionId, active: true } }, include: { session: true }, orderBy: [{ day: "asc" }, { period: "asc" }] }),
    prisma.faculty.findUnique({ where: { userId: user.id }, include: { availability: true } }),
  ]);
  const availability = new Map(faculty?.availability.map(({ slotId, type }) => [slotId, type]));

  return <>
    <AdminHeader eyebrow="FACULTY WORKSPACE" title="Availability" description="Unavailable periods are blocked when scheduling; preferred periods are suggestions." />
    <AdminTable title="Teaching periods" heading columns={["Session", "Day", "Period", "Time", "Availability"]} filterLabel="Day"
      quickGroups={{ allLabel: "All days", options: days.slice(1, 6) }}
      rows={slots.map(slot => {
        const day = days[slot.day] || String(slot.day);
        const type = availability.get(slot.id) ?? "AVAILABLE";
        return {
          id: slot.id,
          group: day,
          cells: [slot.session.name, day, slot.period, `${slot.start}–${slot.end}`, labels.get(type) ?? type],
          actions: <div className="department-row-actions"><AdminDialog title={`Edit availability: ${slot.session.name}, ${day} P${slot.period}`} icon="edit">
            <AdminDialogForm key={type} action={setAvailability}>
              <input type="hidden" name="slotId" value={slot.id} />
              <label>Availability<select name="type" defaultValue={type}>
                {Array.from(labels, ([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select></label>
              <button className="button">Save</button>
            </AdminDialogForm>
          </AdminDialog></div>,
        };
      })} />
  </>;
}
