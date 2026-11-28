import { prisma } from "@/lib/db";
import { getInternalRoleNames } from "@/actions/roles";
import { StaffClient } from "./staff-client";

export const dynamic = "force-dynamic";
export default async function StaffPage() {
  const internalRoles = await getInternalRoleNames();
  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      where: { role: { in: internalRoles }, accountStatus: "APPROVED" },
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
      where: { isInternal: true },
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
