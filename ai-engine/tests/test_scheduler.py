http://localhost:3000/admin/generatefrom app.scheduler import solve


def test_shared_faculty_cannot_be_scheduled_simultaneously():
    events = [{"id": "a", "faculty_id": "f", "group_ids": ["g1"]}, {"id": "b", "faculty_id": "f", "group_ids": ["g2"]}]
    rooms = [{"id": "r1", "capacity": 30, "type": "classroom"}, {"id": "r2", "capacity": 30, "type": "classroom"}]
    assert solve(events, ["mon-1"], rooms)["status"] == "INFEASIBLE"
    result = solve(events, ["mon-1", "mon-2"], rooms)
    assert result["status"] in ("OPTIMAL", "FEASIBLE")
    assert len({a["slot"] for a in result["assignments"]}) == 2


def test_cross_department_enrollment_prevents_student_overlap():
    events = [
        {"id": "cse", "faculty_id": "f1", "group_ids": ["student-1", "student-2"]},
        {"id": "management", "faculty_id": "f2", "group_ids": ["student-1"]},
    ]
    rooms = [{"id": f"r{i}", "capacity": 40, "type": "CLASSROOM"} for i in range(2)]
    assert solve(events, ["mon-1"], rooms)["status"] == "INFEASIBLE"
    result = solve(events, ["mon-1", "mon-2"], rooms)
    assert result["status"] in ("OPTIMAL", "FEASIBLE")
    assert len({entry["slot"] for entry in result["assignments"]}) == 2


def test_room_capacity_and_type_are_mandatory():
    event = [{"id": "lab", "faculty_id": "f1", "group_ids": ["s1", "s2"], "size": 2, "room_type": "LAB"}]
    rooms = [{"id": "small", "capacity": 1, "type": "LAB"}, {"id": "lecture", "capacity": 40, "type": "CLASSROOM"}]
    assert solve(event, ["mon-1"], rooms)["status"] == "INFEASIBLE"


def test_mandatory_unavailability_is_respected():
    event = [{"id": "e", "faculty_id": "f1", "group_ids": ["s1"], "unavailable_slots": ["mon-1"]}]
    rooms = [{"id": "r", "capacity": 30, "type": "CLASSROOM"}]
    result = solve(event, ["mon-1", "mon-2"], rooms)
    assert result["assignments"][0]["slot"] == "mon-2"
