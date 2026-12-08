"use server";
import { createHash, randomBytes } from "node:crypto";
import { hash } from "bcryptjs";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { redirect } from "next/navigation";

const digest = (token: string) => createHash("sha256").update(token).digest("hex");
export async function requestPasswordReset(form: FormData) {
  const email = z.string().email().parse(form.get("email")).toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user?.active) redirect("/forgot-password/sent");
  const token = randomBytes(32).toString("hex");
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const from = process.env.SMTP_FROM;
  const origin = process.env.APPLICATION_URL;
  if (!host || !from || !origin) throw new Error("Password recovery email is not configured.");
  await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: digest(token), expiresAt: new Date(Date.now() + 30 * 60_000) } });
  const mail = nodemailer.createTransport({ host, port, secure: port === 465, auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined });
  await mail.sendMail({ from, to: user.email, subject: "Reset your Schedora AI password", text: `To reset your password, open ${new URL(`/reset-password?token=${token}`, origin)}. This link expires in 30 minutes.` });
  redirect("/forgot-password/sent");
}

export async function resetPassword(form: FormData) {
  const input = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/), password: z.string().min(12).max(128) }).parse(Object.fromEntries(form));
  await prisma.$transaction(async tx => {
    const record = await tx.passwordResetToken.findUnique({ where: { tokenHash: digest(input.token) } });
    if (!record || record.usedAt || record.expiresAt < new Date()) throw new Error("Reset link has expired or was already used.");
    const claimed = await tx.passwordResetToken.updateMany({ where: { id: record.id, usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
    if (!claimed.count) throw new Error("Reset link has already been used.");
    await tx.user.update({ where: { id: record.userId }, data: { passwordHash: await hash(input.password, 12), sessionVersion: { increment: 1 } } });
    await tx.passwordResetToken.updateMany({ where: { userId: record.userId, usedAt: null }, data: { usedAt: new Date() } });
  });
  redirect("/login?reset=success");
}
