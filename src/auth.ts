import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const credentials = z.object({ login: z.string().min(1), password: z.string().min(1) });

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  pages: { signIn: "/login" },
  providers: [Credentials({
    credentials: { login: {}, password: {} },
    async authorize(input) {
      const parsed = credentials.safeParse(input);
      if (!parsed.success) return null;
      const login = parsed.data.login.trim().toLowerCase();
      const user = await prisma.user.findFirst({ where: { OR: [{ email: login }, { loginId: login }] } });
      if (!user?.active || !(await compare(parsed.data.password, user.passwordHash))) return null;
      return { id: user.id, name: user.name, email: user.email, role: user.role, institutionId: user.institutionId, departmentId: user.departmentId, sessionVersion: user.sessionVersion };
    },
  })],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.institutionId = user.institutionId;
        token.departmentId = user.departmentId;
        token.sessionVersion = user.sessionVersion;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
        session.user.role = token.role as "ADMIN" | "HOD" | "FACULTY" | "STUDENT";
        session.user.institutionId = token.institutionId as string;
        session.user.departmentId = token.departmentId as string | null;
        session.user.sessionVersion = token.sessionVersion as number;
      }
      return session;
    },
  },
});
