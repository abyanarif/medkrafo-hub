import { prisma } from "@/lib/db";
import { getOperationalRoleNames } from "@/actions/roles";
import { getSystemSetting } from "@/actions/system-settings";
import { JobdeskClient } from "./jobdesk-client";

const DEFAULT_CATEGORIES = ["Desain Poster", "Video Reels", "Dokumentasi Event", "Copywriting", "Lainnya"];

export const dynamic = "force-dynamic";
export default async function JobdeskPage() {
  const operationalRoles = await getOperationalRoleNames();
  const [jobdesks, users, categoriesSetting] = await Promise.all([
    prisma.jobdesk.findMany({
      include: { pic: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: { in: operationalRoles }, isActive: true, accountStatus: "APPROVED" },
      orderBy: { name: "asc" },
    }),
    getSystemSetting("jobdesk_categories"),
  ]);

  const categories = categoriesSetting
    ? categoriesSetting.split(",").map((c) => c.trim()).filter(Boolean)
    : DEFAULT_CATEGORIES;

  return (
    <JobdeskClient
      jobdesks={JSON.parse(JSON.stringify(jobdesks))}
      users={JSON.parse(JSON.stringify(users))}
      categories={categories}
    />
  );
}
