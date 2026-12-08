import { requireUser } from "@/lib/access";
import { TimetableView } from "@/components/timetable-view";
export default async function Page() { return <TimetableView user={await requireUser(["STUDENT"])} />; }
