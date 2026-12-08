import { requireUser } from "@/lib/access";
import { AppShell } from "@/components/app-shell";
export default async function Layout({ children }: { children: React.ReactNode }) { const user = await requireUser(["HOD"]); return <AppShell role="HOD" name={user.name}>{children}</AppShell>; }
