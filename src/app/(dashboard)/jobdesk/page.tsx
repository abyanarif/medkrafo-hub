import { prisma } from "@/lib/db";
import { getOperationalRoleNames } from "@/actions/roles";
import { JobdeskClient } from "./jobdesk-client";

export const dynamic = "force-dynamic";
export default async function JobdeskPage() {
  const operationalRoles = await getOperationalRoleNames();
  const [jobdesks, users] = await Promise.all([
    prisma.jobdesk.findMany({
      include: { pic: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: { in: operationalRoles }, isActive: true, accountStatus: "APPROVED" },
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
