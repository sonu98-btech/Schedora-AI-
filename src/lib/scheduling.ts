import { prisma } from "@/lib/prisma";

type SnapshotEvent = {
  id: string;
  offering_id: string;
  event_number: number;
  faculty_id: string;
  group_ids: string[];
  size: number;
  room_type: string;
  duration_periods: number;
  unavailable_slots: string[];
};

type SnapshotSlot = { id: string; sectionId: string | null; day: number; period: number; start: string; end: string; isBreak: boolean };

export async function buildSnapshot(sessionId: string, institutionId: string, lunchPeriod?: number) {
  const session = await prisma.academicSession.findFirst({ where: { id: sessionId, institutionId } });
  if (!session) throw new Error("Academic session not found.");
  const [offerings, configuredSlots, rooms, unavailable] = await Promise.all([
    prisma.courseOffering.findMany({ where: { sessionId }, orderBy: { id: "asc" }, include: { allocations: { orderBy: { facultyId: "asc" } }, enrollments: { where: { status: "CONFIRMED" }, orderBy: { studentId: "asc" } } } }),
    prisma.timeSlot.findMany({ where: { sessionId }, orderBy: [{ day: "asc" }, { period: "asc" }] }),
    prisma.room.findMany({ where: { institutionId, active: true }, orderBy: { id: "asc" } }),
    prisma.facultyAvailability.findMany({ where: { slot: { sessionId }, type: "UNAVAILABLE" }, orderBy: [{ facultyId: "asc" }, { slotId: "asc" }] }),
  ]);
  const allSlots = lunchPeriod === undefined ? configuredSlots : configuredSlots.map(slot => ({ ...slot, isBreak: slot.period === lunchPeriod }));
  if (!offerings.length || !allSlots.length || !rooms.length) throw new Error(`Add course offerings, teaching periods and rooms first for session ${session.name} (${sessionId}).`);
  const minutes = (clock: string) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
  const teachingSlots = allSlots.filter(slot => !slot.isBreak);
  if (!teachingSlots.length) throw new Error("Add teaching periods to this session first.");
  const slotMinutes = minutes(teachingSlots[0].end) - minutes(teachingSlots[0].start);
  if (slotMinutes < 30 || slotMinutes > 180) throw new Error("Teaching periods must be between 30 and 180 minutes.");
  if (teachingSlots.some(slot => minutes(slot.end) - minutes(slot.start) !== slotMinutes)) throw new Error("All teaching periods must have the same duration.");
  const events: SnapshotEvent[] = offerings.flatMap(offering => {
    if (offering.allocations.length !== 1) throw new Error(`Offering ${offering.id} must have exactly one allocated teacher.`);
    if (offering.durationMinutes % slotMinutes !== 0) throw new Error(`Offering ${offering.id} duration is not a multiple of the period length.`);
    if (offering.enrollments.length > offering.capacity) throw new Error("Offering capacity exceeded.");
    const facultyId = offering.allocations[0].facultyId;
    const durationPeriods = offering.durationMinutes / slotMinutes;
    return Array.from({ length: offering.weeklySessions }, (_, index) => ({
      id: `${offering.id}:${index + 1}`,
      offering_id: offering.id,
      event_number: index + 1,
      faculty_id: facultyId,
      group_ids: offering.enrollments.map(e => e.studentId),
      size: offering.enrollments.length,
      room_type: offering.roomType,
      duration_periods: durationPeriods,
      unavailable_slots: Array.from(new Set([
        ...unavailable.filter(a => a.facultyId === facultyId).map(a => a.slotId),
        ...allSlots.filter(s => s.isBreak && (!s.sectionId || s.sectionId === offering.sectionId)).flatMap(s => [
          s.id,
          ...allSlots.filter(g => !g.isBreak && g.day === s.day && g.period === s.period && (!g.sectionId || g.sectionId === offering.sectionId)).map(g => g.id),
        ]),
      ])),
    }));
  });
  const slots: SnapshotSlot[] = allSlots.map(s => ({ id: s.id, sectionId: s.sectionId, day: s.day, period: s.period, start: s.start, end: s.end, isBreak: s.isBreak }));
  return { sessionId, slotMinutes, events, slots, rooms: rooms.map(r => ({ id: r.id, type: r.type, capacity: r.capacity })) };
}

export function snapshotsMatch(a: any, b: any): boolean {
  if (!a || !b) return false;
  if (a.sessionId !== b.sessionId) return false;
  if (a.slotMinutes !== b.slotMinutes) return false;
  if (JSON.stringify(a.rooms) !== JSON.stringify(b.rooms)) return false;
  const slotIds = (value: any) => JSON.stringify((value?.slots || []).map((s: any) => typeof s === "string" ? s : s.id).sort());
  if (slotIds(a) !== slotIds(b)) return false;
  if (!Array.isArray(a.events) || !Array.isArray(b.events) || a.events.length !== b.events.length) return false;
  const normalize = (event: any) => ({ id: event.id, offering_id: event.offering_id, event_number: event.event_number, faculty_id: event.faculty_id, size: event.size, room_type: event.room_type, duration_periods: event.duration_periods || 1, group_ids: event.group_ids || [], unavailable_slots: event.unavailable_slots || [] });
  const byId = (events: any[]) => new Map(events.map((event: any) => [event.id, normalize(event)]));
  const left = byId(a.events);
  const right = byId(b.events);
  for (const [id, event] of left) {
    const other = right.get(id);
    if (!other || JSON.stringify(event) !== JSON.stringify(other)) return false;
  }
  return true;
}

export async function validateAssignments(snapshot: Awaited<ReturnType<typeof buildSnapshot>>, assignments: { event_id: string; slot: string; room_id: string }[]) {
  const events = new Map((snapshot.events || []).map(e => [e.id, e]));
  const resolveEvent = (eventId: string) => {
    const direct = events.get(eventId);
    if (direct) return direct;
    const [offeringId, encoded] = eventId.split(":");
    const number = Number(encoded);
    if (number >= 100) return (snapshot.events || []).find(e => e.offering_id === offeringId && e.event_number === Math.floor(number / 100));
    return undefined;
  };
  const slots = new Map((snapshot.slots || []).map(s => [typeof s === "string" ? s : s.id, s]));
  const rooms = new Map((snapshot.rooms || []).map(r => [r.id, r]));
  const perEvent = new Map<string, { event: any; assignments: typeof assignments }>();
  for (const assignment of assignments) {
    const event = resolveEvent(assignment.event_id);
    if (!event) throw new Error("Unknown event in assignments.");
    const list = perEvent.get(event.id) ?? { event, assignments: [] };
    list.assignments.push(assignment);
    perEvent.set(event.id, list);
  }
  for (const [id, { event, assignments: list }] of perEvent) {
    const required = event.duration_periods || 1;
    if (list.length !== required) throw new Error(`Event ${id} must be scheduled in ${required} period(s).`);
    if (new Set(list.map(a => a.room_id)).size !== 1) throw new Error("A multi-period session must stay in one room.");
    const details = list.map(a => slots.get(a.slot)).filter(Boolean);
    if (details.length !== list.length) throw new Error("Unknown slot in assignments.");
    if (required > 1) {
      const any = details[0] as SnapshotSlot;
      if (any.isBreak || details.some(s => (s as SnapshotSlot).day !== any.day)) throw new Error("Multi-period sessions must be on one working day.");
      const periods = (details as SnapshotSlot[]).map(s => s.period).sort((x, y) => x - y);
      for (let index = 1; index < periods.length; index += 1) if (periods[index] !== periods[index - 1] + 1) throw new Error("Practical sessions must use consecutive periods.");
    }
  }
  const occupiedRooms = new Set<string>();
  const occupiedFaculty = new Set<string>();
  const occupiedStudents = new Set<string>();
  const seen = new Set<string>();
  for (const assignment of assignments) {
    const event = resolveEvent(assignment.event_id)!;
    const room = rooms.get(assignment.room_id);
    const slot = slots.get(assignment.slot);
    if (!room || !slot || seen.has(`${assignment.event_id}:${assignment.slot}`)) throw new Error("Unknown or duplicated assignment.");
    seen.add(`${assignment.event_id}:${assignment.slot}`);
    if (event.room_type !== room.type || event.size > room.capacity || event.unavailable_slots.includes(assignment.slot)) throw new Error("Room or faculty availability violation.");
    const rk = `${assignment.slot}:${room.id}`;
    const fk = `${assignment.slot}:${event.faculty_id}`;
    if (occupiedRooms.has(rk) || occupiedFaculty.has(fk)) throw new Error("Room or faculty conflict.");
    occupiedRooms.add(rk); occupiedFaculty.add(fk);
    for (const student of event.group_ids || []) {
      const key = `${assignment.slot}:${student}`;
      if (occupiedStudents.has(key)) throw new Error("Student scheduling conflict.");
      occupiedStudents.add(key);
    }
  }
}
