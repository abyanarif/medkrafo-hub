import { prisma } from "@/lib/db";
import { getOperationalRoleNames } from "@/actions/roles";
import { ContentClient } from "./content-client";

export const dynamic = "force-dynamic";
export default async function KontenPage() {
  const operationalRoles = await getOperationalRoleNames();
  const [schedules, users] = await Promise.all([
    prisma.contentSchedule.findMany({
      include: { picDesign: true, picCopywriter: true },
      orderBy: { publishDate: "asc" },
    }),
    prisma.user.findMany({
      where: { role: { in: operationalRoles }, isActive: true, accountStatus: "APPROVED" },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <ContentClient
      schedules={JSON.parse(JSON.stringify(schedules))}
      users={JSON.parse(JSON.stringify(users))}
    />
  );
}
