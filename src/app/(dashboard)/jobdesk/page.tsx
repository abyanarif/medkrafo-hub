import { prisma } from "@/lib/db";
import { getInternalRoleNames } from "@/actions/roles";
import { JobdeskClient } from "./jobdesk-client";

export const dynamic = "force-dynamic";
export default async function JobdeskPage() {
  const internalRoles = await getInternalRoleNames();
  const [jobdesks, users] = await Promise.all([
    prisma.jobdesk.findMany({
      include: { pic: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: { in: internalRoles }, isActive: true, accountStatus: "APPROVED" },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <JobdeskClient
      jobdesks={JSON.parse(JSON.stringify(jobdesks))}
      users={JSON.parse(JSON.stringify(users))}
    />
  );
}
