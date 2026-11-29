"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";

async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    throw new Error("Unauthorized: Admin only");
  }
  return session;
}

export async function getSystemSetting(key: string): Promise<string | null> {
  const setting = await prisma.systemSetting.findUnique({ where: { key } });
  return setting?.value ?? null;
}

export async function getSystemSettings() {
  await requireAdmin();
  return prisma.systemSetting.findMany({ orderBy: { key: "asc" } });
}

export async function upsertSystemSetting(key: string, value: string) {
  await requireAdmin();
  await prisma.systemSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
  revalidatePath("/admin");
}

export async function deleteSystemSetting(key: string) {
  await requireAdmin();
  await prisma.systemSetting.deleteMany({ where: { key } });
  revalidatePath("/admin");
}
