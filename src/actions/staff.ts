"use server";

import { prisma } from "@/lib/db";
import type { Role, Specialty } from "@/generated/prisma/client";

export async function getUsers(filters?: {
  role?: Role;
  specialty?: Specialty;
  isActive?: boolean;
}) {
  return prisma.user.findMany({
    where: {
      ...(filters?.role && { role: filters.role }),
      ...(filters?.specialty && { specialty: filters.specialty }),
      ...(filters?.isActive !== undefined && { isActive: filters.isActive }),
    },
    orderBy: { name: "asc" },
  });
}

export async function getUsersWithWorkload() {
  return prisma.user.findMany({
    where: { role: { in: ["BPH", "STAFF"] } },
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
}
