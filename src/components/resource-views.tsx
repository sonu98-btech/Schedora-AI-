"use client";

import { useState, type ReactNode } from "react";

export function ResourceViews({ rooms, periods }: { rooms: ReactNode; periods: ReactNode }) {
  const [view, setView] = useState<"rooms" | "periods">("rooms");

  return <>
    <div className="resource-view-switch" role="group" aria-label="Resource view">
      <button type="button" className={`button small${view === "rooms" ? "" : " secondary"}`} aria-pressed={view === "rooms"} aria-controls="resource-rooms" onClick={() => setView("rooms")}>Rooms</button>
      <button type="button" className={`button small${view === "periods" ? "" : " secondary"}`} aria-pressed={view === "periods"} aria-controls="resource-periods" onClick={() => setView("periods")}>Periods</button>
    </div>
    <div id="resource-rooms" hidden={view !== "rooms"}>{rooms}</div>
    <div id="resource-periods" hidden={view !== "periods"}>{periods}</div>
  </>;
}
