import { requireUser } from "@/lib/access";

export default async function AcademicLayout({ children }: { children: React.ReactNode }) {
  await requireUser(["ADMIN"]);
  return children;
}
