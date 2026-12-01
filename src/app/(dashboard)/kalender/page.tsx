import { getCalendarEvents } from "@/actions/calendar";
import { prisma } from "@/lib/db";
import { CalendarClient } from "./calendar-client";
import type { CalendarScope } from "@prisma/client";

export type CalendarEventItem = {
  id: string;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string;
  scope: CalendarScope;
  colorCode: string | null;
  createdAt: string;
  updatedAt: string;
  source: "CALENDAR" | "JOBDESK";
};

export const dynamic = "force-dynamic";
export default async function KalenderPage() {
  const [events, jobdesks] = await Promise.all([
    getCalendarEvents(),
    prisma.jobdesk.findMany({
      where: { deadline: { not: null } },
      include: { pic: true },
    }),
  ]);

  const calendarEvents: CalendarEventItem[] = events.map((e) => ({
    ...JSON.parse(JSON.stringify(e)),
    source: "CALENDAR" as const,
  }));

  const jobdeskEvents: CalendarEventItem[] = jobdesks.map((j) => ({
    id: `jobdesk-${j.id}`,
    title: `[Jobdesk] ${j.title}`,
    description: j.pic ? `PIC: ${j.pic.name}${j.description ? ` — ${j.description}` : ""}` : j.description,
    startDate: j.deadline!.toISOString(),
    endDate: j.deadline!.toISOString(),
    scope: "MEDKRAFO" as CalendarScope,
    colorCode: j.status === "DONE" ? "#10b981" : j.priority === "URGENT" ? "#ef4444" : "#f59e0b",
    createdAt: j.createdAt.toISOString(),
    updatedAt: j.updatedAt.toISOString(),
    source: "JOBDESK" as const,
  }));

  const allEvents = [...calendarEvents, ...jobdeskEvents];

  return <CalendarClient events={allEvents} />;
}
