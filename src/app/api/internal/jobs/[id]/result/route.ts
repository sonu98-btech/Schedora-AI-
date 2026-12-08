import { prisma } from "@/lib/prisma";
import { internalAuthorized } from "@/lib/internal";
import { validateAssignments } from "@/lib/scheduling";
import { z } from "zod";
import type { buildSnapshot } from "@/lib/scheduling";

const resultSchema = z.object({ workerId: z.string().min(1), status: z.enum(["OPTIMAL", "FEASIBLE", "INFEASIBLE", "MODEL_INVALID", "UNKNOWN"]), assignments: z.array(z.object({ event_id: z.string(), slot: z.string(), room_id: z.string() })), error: z.string().max(2000).optional() });
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!internalAuthorized(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = resultSchema.safeParse(await request.json());
  if (!parsed.success) return Response.json({ error: "Invalid result" }, { status: 400 });
  const { id } = await params;
  const job = await prisma.generationJob.findFirst({ where: { id, status: "SOLVING", workerId: parsed.data.workerId } });
  if (!job) return Response.json({ error: "Job not claimed by this worker" }, { status: 409 });
  const { status, assignments } = parsed.data;
  try {
    if (status === "OPTIMAL" || status === "FEASIBLE") {
      const snapshot = job.snapshot as unknown as Awaited<ReturnType<typeof buildSnapshot>>;
      await validateAssignments(snapshot, assignments);
      await prisma.$transaction(async tx => {
        const current = await tx.generationJob.updateMany({ where: { id, status: "SOLVING", workerId: parsed.data.workerId }, data: { status: "COMPLETED", solverStatus: status, completedAt: new Date() } });
        if (!current.count) throw new Error("Job already completed.");
        const latest = await tx.timetable.aggregate({ where: { sessionId: job.sessionId }, _max: { version: true } });
        const counters = new Map<string, number>();
        await tx.timetable.create({ data: { sessionId: job.sessionId, jobId: id, version: (latest._max.version || 0) + 1, entries: { create: assignments.map(a => { const event = snapshot.events.find(e => e.id === a.event_id)!; const next = (counters.get(event.id) || 0) + 1; counters.set(event.id, next); const eventNumber = event.duration_periods > 1 ? event.event_number * 100 + (next - 1) : event.event_number; return { offeringId: event.offering_id, eventNumber, roomId: a.room_id, slotId: a.slot }; }) } } });
      });
    } else {
      await prisma.generationJob.update({ where: { id }, data: { status: status === "INFEASIBLE" ? "INFEASIBLE" : "FAILED", solverStatus: status, error: parsed.data.error || null, completedAt: new Date() } });
    }
    return Response.json({ ok: true });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Validation failed" }, { status: 422 }); }
}
