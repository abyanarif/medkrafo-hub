import { prisma } from "@/lib/db";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import {
  Inbox,
  Newspaper,
  ClipboardList,
  CalendarDays,
  AlertTriangle,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function formatDate(date: Date) {
  return format(date, "dd MMM yyyy", { locale: id });
}

async function fetchDashboardData() {
  const now = new Date();
  const weekEnd = new Date(now.getTime() + 7 * 86400000);

  const [
    antreanCount,
    contentThisWeek,
    activeJobdesks,
    nextEvent,
    urgentDesigns,
    urgentJobdesks,
    staffWorkload,
  ] = await Promise.all([
    prisma.designRequest.count({ where: { status: "ANTREAN" } }),
    prisma.contentSchedule.count({
      where: { publishDate: { gte: now, lte: weekEnd } },
    }),
    prisma.jobdesk.count({ where: { status: { not: "DONE" } } }),
    prisma.calendarEvent.findFirst({
      where: { startDate: { gte: now } },
      orderBy: { startDate: "asc" },
    }),
    prisma.designRequest.findMany({
      where: {
        deadline: { gte: now, lte: weekEnd },
        status: { not: "SIAP_PUBLISH" },
      },
      orderBy: { deadline: "asc" },
      take: 5,
    }),
    prisma.jobdesk.findMany({
      where: {
        deadline: { gte: now, lte: weekEnd },
        status: { not: "DONE" },
      },
      orderBy: { deadline: "asc" },
      take: 5,
    }),
    prisma.user.findMany({
      where: { role: { in: ["BPH", "STAFF"] }, isActive: true },
      include: {
        _count: {
          select: {
            assignedJobdesks: { where: { status: { not: "DONE" } } },
            assignedDesigns: { where: { status: { not: "SIAP_PUBLISH" } } },
          },
        },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return {
    antreanCount,
    contentThisWeek,
    activeJobdesks,
    nextEvent,
    urgentDesigns,
    urgentJobdesks,
    staffWorkload,
  };
}

export const dynamic = "force-dynamic";
export default async function DashboardPage() {
  try {
    const data = await fetchDashboardData();
    return <DashboardContent {...data} />;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const stack = err instanceof Error ? err.stack : "";
    return (
      <div style={{ padding: "2rem", fontFamily: "monospace" }}>
        <h1 style={{ color: "red", fontSize: "1.5rem" }}>
          Server Error (Dashboard)
        </h1>
        <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
          {msg}
        </pre>
        <pre
          style={{
            whiteSpace: "pre-wrap",
            wordBreak: "break-all",
            fontSize: "0.75rem",
            opacity: 0.7,
            marginTop: "1rem",
          }}
        >
          {stack}
        </pre>
        <p style={{ marginTop: "1rem" }}>
          DB URL set: {process.env.DATABASE_URL ? "yes" : "no"}
        </p>
      </div>
    );
  }
}

function DashboardContent({
  antreanCount,
  contentThisWeek,
  activeJobdesks,
  nextEvent,
  urgentDesigns,
  urgentJobdesks,
  staffWorkload,
}: Awaited<ReturnType<typeof fetchDashboardData>>) {
  const kpis = [
    {
      label: "Antrean Desain",
      value: antreanCount,
      icon: Inbox,
      color: "text-orange-500",
    },
    {
      label: "Konten Minggu Ini",
      value: contentThisWeek,
      icon: Newspaper,
      color: "text-blue-500",
    },
    {
      label: "Jobdesk Aktif",
      value: activeJobdesks,
      icon: ClipboardList,
      color: "text-purple-500",
    },
    {
      label: "Proker Terdekat",
      value: nextEvent ? formatDate(nextEvent.startDate) : "-",
      subtitle: nextEvent?.title,
      icon: CalendarDays,
      color: "text-green-500",
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {kpi.label}
              </CardTitle>
              <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
              {kpi.subtitle && (
                <p className="text-xs text-muted-foreground mt-1 truncate">
                  {kpi.subtitle}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              Deadline Mendesak
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {urgentDesigns.length === 0 && urgentJobdesks.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Tidak ada deadline mendesak minggu ini.
              </p>
            )}
            {urgentDesigns.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{d.title}</p>
                  <p className="text-xs text-muted-foreground">
                    Request Desain &middot; {d.requesterDept}
                  </p>
                </div>
                <Badge variant="outline" className="ml-2 shrink-0 text-xs">
                  {formatDate(d.deadline)}
                </Badge>
              </div>
            ))}
            {urgentJobdesks.map((j) => (
              <div
                key={j.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{j.title}</p>
                  <p className="text-xs text-muted-foreground">
                    Jobdesk &middot; {j.category}
                  </p>
                </div>
                {j.deadline && (
                  <Badge variant="outline" className="ml-2 shrink-0 text-xs">
                    {formatDate(j.deadline)}
                  </Badge>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-blue-500" />
              Beban Kerja Staff
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {staffWorkload.map((user) => {
              const total =
                user._count.assignedJobdesks + user._count.assignedDesigns;
              const colorClass =
                total >= 5
                  ? "text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400"
                  : total >= 3
                    ? "text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400"
                    : "text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400";
              return (
                <div
                  key={user.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-medium">
                      {user.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {user.position?.replace("_", " ") ?? user.role}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className={colorClass}>
                    {total} tugas
                  </Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
