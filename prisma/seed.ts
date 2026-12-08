import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { databaseUrl } from "../src/lib/db-url";

const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });

async function main() {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error("Set INITIAL_ADMIN_EMAIL and an INITIAL_ADMIN_PASSWORD of at least 12 characters.");
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("A user with this email already exists; no account was changed.");
    return;
  }
  const institution = await prisma.institution.upsert({ where: { code: "TIMEAI" }, update: {}, create: { code: "TIMEAI", name: "TimeAI Institution" } });
  await prisma.user.create({ data: { institutionId: institution.id, email, loginId: email, name: "Administrator", role: "ADMIN", passwordHash: await hash(password, 12) } });
  console.log("Initial administrator created.");
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
