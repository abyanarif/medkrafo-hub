import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getAllDepartments } from "@/actions/departments";
import { AdminClient } from "./admin-client";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/");

  const [pendingUsers, resetRequests, allUsers, stats, roles, settings, announcements, auditLogs, departments] =
    await Promise.all([
      prisma.user.findMany({
        where: { accountStatus: "PENDING" },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.findMany({
        where: { resetRequested: true },
        orderBy: { resetRequestedAt: "desc" },
      }),
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          username: true,
          nim: true,
          email: true,
          role: true,
          accountStatus: true,
          position: true,
          specialty: true,
          contact: true,
          isActive: true,
          resetRequested: true,
          resetRequestedAt: true,
          createdAt: true,
        },
      }),
      Promise.all([
        prisma.user.count({ where: { accountStatus: "PENDING" } }),
        prisma.user.count({ where: { resetRequested: true } }),
        prisma.user.count(),
        prisma.user.count({
          where: { isActive: true, accountStatus: "APPROVED" },
        }),
        prisma.announcement.count({ where: { isActive: true } }),
      ]).then(([pending, resetReqs, total, active, activeAnnouncements]) => ({
        pending,
        resetRequests: resetReqs,
        totalUsers: total,
        activeUsers: active,
        activeAnnouncements,
      })),
      prisma.role.findMany({ orderBy: { order: "asc" } }),
      prisma.systemSetting.findMany({ orderBy: { key: "asc" } }),
      prisma.announcement.findMany({
        orderBy: { createdAt: "desc" },
        include: { createdBy: { select: { name: true } } },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      getAllDepartments(),
    ]);

  return (
    <AdminClient
      pendingUsers={JSON.parse(JSON.stringify(pendingUsers))}
      resetRequests={JSON.parse(JSON.stringify(resetRequests))}
      allUsers={JSON.parse(JSON.stringify(allUsers))}
      stats={stats}
      roles={JSON.parse(JSON.stringify(roles))}
      settings={JSON.parse(JSON.stringify(settings))}
      announcements={JSON.parse(JSON.stringify(announcements))}
      auditLogs={JSON.parse(JSON.stringify(auditLogs))}
      departments={JSON.parse(JSON.stringify(departments))}
    />
  );
}
