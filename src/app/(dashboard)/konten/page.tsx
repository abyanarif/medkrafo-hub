import { prisma } from "@/lib/db";
import { getInternalRoleNames } from "@/actions/roles";
import { ContentClient } from "./content-client";

export const dynamic = "force-dynamic";
export default async function KontenPage() {
  const internalRoles = await getInternalRoleNames();
  const [schedules, users] = await Promise.all([
    prisma.contentSchedule.findMany({
      include: { picDesign: true, picCopywriter: true },
      orderBy: { publishDate: "asc" },
    }),
    prisma.user.findMany({
      where: { role: { in: internalRoles }, isActive: true, accountStatus: "APPROVED" },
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
