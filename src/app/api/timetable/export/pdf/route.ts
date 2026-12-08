import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getTimetablePdfData, PdfError, type PdfUser } from "@/lib/pdf/timetable-data";
import { generateTimetablePdf } from "@/lib/pdf/timetable-pdf";
import type { PdfView } from "@/lib/pdf/pdf-types";

export const runtime = "nodejs";

const views: PdfView[] = ["class", "student", "faculty", "department", "program", "classroom", "laboratory"];

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true, institutionId: true, departmentId: true, name: true, sessionVersion: true, active: true },
  });
  if (!user?.active || user.sessionVersion !== session.user.sessionVersion) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const timetableId = url.searchParams.get("timetableId");
  const requestedView = url.searchParams.get("view") as PdfView | null;
  if (!timetableId || !requestedView || !views.includes(requestedView)) return Response.json({ error: "Select a timetable and export type." }, { status: 400 });

  try {
    const data = await getTimetablePdfData({
      timetableId,
      view: requestedView,
      sectionId: url.searchParams.get("sectionId") || undefined,
      roomId: url.searchParams.get("roomId") || undefined,
      departmentId: url.searchParams.get("departmentId") || undefined,
      programId: url.searchParams.get("programId") || undefined,
      facultyId: url.searchParams.get("facultyId") || undefined,
      studentId: url.searchParams.get("studentId") || undefined,
    }, user as PdfUser);
    const bytes = await generateTimetablePdf(data);
    const disposition = url.searchParams.get("mode") === "preview" ? "inline" : "attachment";
    return new Response(bytes.buffer as ArrayBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${disposition}; filename="${data.filename}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof PdfError) return Response.json({ error: error.message }, { status: error.status });
    return Response.json({ error: "The PDF could not be generated." }, { status: 500 });
  }
}
