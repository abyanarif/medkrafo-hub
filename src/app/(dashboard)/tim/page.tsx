import { prisma } from "@/lib/db";
import { StaffClient } from "./staff-client";

export const dynamic = "force-dynamic";
export default async function StaffPage() {
  const users = await prisma.user.findMany({
    where: { role: { in: ["ADMIN", "BPH", "STAFF"] }, accountStatus: "APPROVED" },
    include: {
      _count: {
        select: {
          assignedJobdesks: { where: { status: { not: "DONE" } } },
          assignedDesigns: { where: { status: { not: "SIAP_PUBLISH" } } },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return <StaffClient users={JSON.parse(JSON.stringify(users))} />;
}
