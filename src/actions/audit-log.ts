"use server";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";

async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    throw new Error("Unauthorized: Admin only");
  }
  return session;
}

export async function createAuditLog(data: {
  action: string;
  entityType?: string;
  entityId?: string;
  details?: string;
}) {
  let userId: string | undefined;
  let userName: string | undefined;
  try {
    const session = await getSession();
    if (session) {
      userId = session.userId;
      userName = session.name;
    }
  } catch {
    // Session unavailable — log without user info
  }

  await prisma.auditLog.create({
    data: {
      action: data.action,
      entityType: data.entityType ?? null,
      entityId: data.entityId ?? null,
      userId: userId ?? null,
      userName: userName ?? null,
      details: data.details ?? null,
    },
  });
}

export async function getAuditLogs(filters?: {
  action?: string;
  entityType?: string;
  limit?: number;
  offset?: number;
}) {
  await requireAdmin();

  const limit = filters?.limit ?? 50;
  const offset = filters?.offset ?? 0;

  const where = {
    ...(filters?.action && { action: filters.action }),
    ...(filters?.entityType && { entityType: filters.entityType }),
  };

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { logs, total };
}
