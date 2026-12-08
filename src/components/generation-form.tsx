"use client";

import { useMemo, useState } from "react";

type SessionOption = { id: string; name: string };
type SlotOption = { sessionId: string; period: number; start: string; end: string };

export function GenerationForm({ sessions, slots }: { sessions: SessionOption[]; slots: SlotOption[] }) {
  const [sessionId, setSessionId] = useState(sessions[0]?.id || "");
  const availableSlots = useMemo(() => Array.from(new Map(slots.filter(slot => slot.sessionId === sessionId).map(slot => [slot.period, slot])).values()), [sessionId, slots]);
  return <>
    <label>Academic session
      <select name="sessionId" value={sessionId} onChange={event => setSessionId(event.target.value)} required>
        <option value="">Select academic session</option>
        {sessions.map(session => <option key={session.id} value={session.id}>{session.name}</option>)}
      </select>
    </label>
    <label>Lunch period
      <select name="lunchPeriod" required disabled={!availableSlots.length}>
        <option value="">Select lunch period</option>
        {availableSlots.map(slot => <option key={slot.period} value={slot.period}>Period {slot.period} · {slot.start}–{slot.end}</option>)}
      </select>
    </label>
  </>;
}
