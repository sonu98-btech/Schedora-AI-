import { prisma } from "@/lib/prisma";
import { internalAuthorized } from "@/lib/internal";
import { z } from "zod";
export async function POST(request: Request) {
  if (!internalAuthorized(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = z.object({ workerId: z.string().min(1).max(100) }).safeParse(await request.json());
  if (!body.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  // Conditional update prevents a competing worker from claiming the same job.
  const candidates = await prisma.generationJob.findMany({ where: { OR: [{ status: "QUEUED" }, { status: "SOLVING", leaseUntil: { lt: new Date() } }] }, orderBy: { createdAt: "asc" }, take: 10, select: { id: true } });
  for (const candidate of candidates) {
    const claimed = await prisma.generationJob.updateMany({ where: { id: candidate.id, OR: [{ status: "QUEUED" }, { status: "SOLVING", leaseUntil: { lt: new Date() } }] }, data: { status: "SOLVING", workerId: body.data.workerId, leaseUntil: new Date(Date.now() + 5 * 60_000) } });
    if (claimed.count) { const job = await prisma.generationJob.findUniqueOrThrow({ where: { id: candidate.id } }); return Response.json({ id: job.id, snapshot: job.snapshot }); }
  }
  return Response.json({ job: null });
}
