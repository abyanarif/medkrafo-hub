import { prisma } from "@/lib/db";
import { getOperationalRoleNames } from "@/actions/roles";
import { StaffClient } from "./staff-client";

export const dynamic = "force-dynamic";
export default async function StaffPage() {
  const operationalRoles = await getOperationalRoleNames();
  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      where: { role: { in: operationalRoles }, accountStatus: "APPROVED" },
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
    prisma.role.findMany({
      where: { isInternal: true, isOperational: true },
      orderBy: { order: "asc" },
      select: { name: true, label: true },
    }),
  ]);

  return (
    <StaffClient
      users={JSON.parse(JSON.stringify(users))}
      roles={roles}
    />
  );
}
