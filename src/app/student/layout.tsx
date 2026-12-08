import { requireUser } from "@/lib/access";
import { AppShell } from "@/components/app-shell";
export default async function Layout({ children }: { children: React.ReactNode }) { const user = await requireUser(["STUDENT"]); return <AppShell role="STUDENT" name={user.name}>{children}</AppShell>; }
