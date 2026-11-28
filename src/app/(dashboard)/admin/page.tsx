import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { AdminClient } from "./admin-client";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/");

  const [pendingUsers, resetRequests, allUsers, stats, roles] =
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
      ]).then(([pending, resetReqs, total, active]) => ({
        pending,
        resetRequests: resetReqs,
        totalUsers: total,
        activeUsers: active,
      })),
      prisma.role.findMany({ orderBy: { order: "asc" } }),
    ]);

  return (
    <AdminClient
      pendingUsers={JSON.parse(JSON.stringify(pendingUsers))}
      resetRequests={JSON.parse(JSON.stringify(resetRequests))}
      allUsers={JSON.parse(JSON.stringify(allUsers))}
      stats={stats}
      roles={JSON.parse(JSON.stringify(roles))}
    />
  );
}
