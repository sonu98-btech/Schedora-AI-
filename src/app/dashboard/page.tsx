import { requireUser } from "@/lib/access";
import { redirect } from "next/navigation";
export default async function Dashboard() { const user = await requireUser(); redirect(`/${user.role.toLowerCase()}/dashboard`); }
