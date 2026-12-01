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

export async function getDepartments() {
  return prisma.department.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });
}

export async function getAllDepartments() {
  await requireAdmin();
  return prisma.department.findMany({ orderBy: { order: "asc" } });
}

export async function createDepartment(name: string) {
  await requireAdmin();
  const existing = await prisma.department.findUnique({ where: { name } });
  if (existing) throw new Error("Departemen sudah ada");
  const maxOrder = await prisma.department.aggregate({ _max: { order: true } });
  await prisma.department.create({
    data: { name, order: (maxOrder._max.order ?? -1) + 1 },
  });
  revalidatePath("/admin");
}

export async function updateDepartment(id: string, data: { name?: string; order?: number; isActive?: boolean }) {
  await requireAdmin();
  if (data.name) {
    const existing = await prisma.department.findFirst({
      where: { name: data.name, NOT: { id } },
    });
    if (existing) throw new Error("Nama departemen sudah dipakai");
  }
  await prisma.department.update({ where: { id }, data });
  revalidatePath("/admin");
}

export async function deleteDepartment(id: string) {
  await requireAdmin();
  await prisma.department.delete({ where: { id } });
  revalidatePath("/admin");
}
