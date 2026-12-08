"""CP-SAT scheduling core for one- and multi-period weekly events."""
from ortools.sat.python import cp_model


def _sid(slot):
    return slot if isinstance(slot, str) else slot["id"]


def _day(slot):
    return 0 if isinstance(slot, str) else slot.get("day", 0)


def _period(slot):
    return 0 if isinstance(slot, str) else slot.get("period", 0)


def _is_break(slot):
    return False if isinstance(slot, str) else bool(slot.get("isBreak", False))


def _pattern(events_duration, slots, start):
    duration = max(1, int(events_duration or 1))
    if duration == 1:
        return [slots[start]] if start < len(slots) else None
    base = slots[start]
    if isinstance(base, str):
        return None
    pattern = [base]
    for offset in range(1, duration):
        if start + offset >= len(slots):
            return None
        candidate = slots[start + offset]
        if isinstance(candidate, str) or _day(candidate) != _day(base) or _period(candidate) != _period(base) + offset or _is_break(candidate):
            return None
        pattern.append(candidate)
    return pattern


def solve(events, slots, rooms, timeout_seconds=10):
    """Choose a room and consecutive slots for every weekly teaching event."""
    ordered = sorted([slot for slot in slots if not _is_break(slot)], key=lambda slot: (_day(slot), _period(slot)))
    available_rooms = {}
    for room in rooms:
        available_rooms.setdefault(room["type"], []).append(room)
        available_rooms.setdefault("*", []).append(room)

    model = cp_model.CpModel()
    options = {}
    for event in events:
        event_options = []
        unavailable = set(event.get("unavailable_slots", []))
        duration = event.get("duration_periods", 1)
        for start in range(len(ordered)):
            pattern = _pattern(duration, ordered, start)
            if pattern is None or any(_sid(slot) in unavailable for slot in pattern):
                continue
            candidates = available_rooms.get(event.get("room_type"), []) if event.get("room_type") else available_rooms["*"]
            for room in candidates:
                if event.get("size", 0) > room["capacity"]:
                    continue
                key = (event["id"], room["id"], tuple(_sid(slot) for slot in pattern))
                options[key] = model.new_bool_var("choice_%s_%s_%s" % (event["id"], room["id"], "_".join(_sid(slot) for slot in pattern)))
                event_options.append(options[key])
        model.add_exactly_one(event_options)

    room_conflicts = {}
    faculty_conflicts = {}
    student_conflicts = {}
    for (event_id, room_id, slot_ids), var in options.items():
        event = next(item for item in events if item["id"] == event_id)
        for slot_id in slot_ids:
            room_conflicts.setdefault((slot_id, room_id), []).append(var)
            faculty_conflicts.setdefault((slot_id, event["faculty_id"]), []).append(var)
            for student in event.get("group_ids", []):
                student_conflicts.setdefault((slot_id, student), []).append(var)

    for variables in room_conflicts.values():
        if len(variables) > 1:
            model.add_at_most_one(variables)
    for variables in faculty_conflicts.values():
        if len(variables) > 1:
            model.add_at_most_one(variables)
    for variables in student_conflicts.values():
        if len(variables) > 1:
            model.add_at_most_one(variables)

    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds = timeout_seconds
    status = solver.solve(model)
    assignments = []
    if status in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        for (event_id, room_id, slot_ids), var in options.items():
            if solver.value(var):
                for slot_id in slot_ids:
                    assignments.append({"event_id": event_id, "slot": slot_id, "room_id": room_id})
    return {"status": solver.status_name(status), "assignments": assignments}
