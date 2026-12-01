import { prisma } from "@/lib/db";
import { getOperationalRoleNames } from "@/actions/roles";
import { getDepartments } from "@/actions/departments";
import { KanbanBoard } from "./kanban-board";

export const dynamic = "force-dynamic";
export default async function RequestDesainPage() {
  const operationalRoles = await getOperationalRoleNames();
  const [designRequests, users, departments] = await Promise.all([
    prisma.designRequest.findMany({
      include: { pic: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: { in: operationalRoles }, isActive: true, accountStatus: "APPROVED" },
      orderBy: { name: "asc" },
    }),
    getDepartments(),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Request Desain</h1>
        <p className="text-muted-foreground text-sm">
          Kelola dan tracking antrean request desain
        </p>
      </div>
      <KanbanBoard
        designRequests={JSON.parse(JSON.stringify(designRequests))}
        users={JSON.parse(JSON.stringify(users))}
        departments={departments.map((d) => d.name)}
      />
    </div>
  );
}
