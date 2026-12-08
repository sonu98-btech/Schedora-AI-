import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";

export async function requireUser(roles?: Role[]) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, name: true, email: true, role: true, departmentId: true, institutionId: true, active: true, sessionVersion: true } });
  if (!user || !user.active || user.sessionVersion !== session.user.sessionVersion) redirect("/login");
  if (roles && !roles.includes(user.role)) redirect("/unauthorized");
  return user;
}
