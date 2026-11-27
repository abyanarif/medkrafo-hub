import { getCalendarEvents } from "@/actions/calendar";
import { CalendarClient } from "./calendar-client";

export const dynamic = "force-dynamic";
export default async function KalenderPage() {
  const events = await getCalendarEvents();
  return <CalendarClient events={JSON.parse(JSON.stringify(events))} />;
}
