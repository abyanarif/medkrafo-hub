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

export async function getRoles() {
  return prisma.role.findMany({ orderBy: { order: "asc" } });
}

export async function getInternalRoleNames(): Promise<string[]> {
  const roles = await prisma.role.findMany({
    where: { isInternal: true },
    select: { name: true },
    orderBy: { order: "asc" },
  });
  return roles.map((r) => r.name);
}

export async function getOperationalRoleNames(): Promise<string[]> {
  const roles = await prisma.role.findMany({
    where: { isInternal: true, isOperational: true },
    select: { name: true },
    orderBy: { order: "asc" },
  });
  return roles.map((r) => r.name);
}

export async function createRole(data: {
  name: string;
  label: string;
  color: string;
  isInternal: boolean;
  isOperational?: boolean;
}) {
  await requireAdmin();

  const name = data.name.toUpperCase().replace(/\s+/g, "_");
  if (name.length < 2) throw new Error("Nama role minimal 2 karakter");

  const existing = await prisma.role.findUnique({ where: { name } });
  if (existing) throw new Error("Nama role sudah dipakai");

  const maxOrder = await prisma.role.aggregate({ _max: { order: true } });

  await prisma.role.create({
    data: {
      name,
      label: data.label,
      color: data.color || "gray",
      isInternal: data.isInternal,
      isOperational: data.isOperational ?? true,
      order: (maxOrder._max.order ?? -1) + 1,
    },
  });

  revalidatePath("/admin");
}

export async function updateRole(
  id: string,
  data: {
    label?: string;
    color?: string;
    isInternal?: boolean;
    isOperational?: boolean;
    order?: number;
  }
) {
  await requireAdmin();

  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) throw new Error("Role tidak ditemukan");

  await prisma.role.update({
    where: { id },
    data: {
      ...(data.label !== undefined && { label: data.label }),
      ...(data.color !== undefined && { color: data.color }),
      ...(data.isInternal !== undefined && { isInternal: data.isInternal }),
      ...(data.isOperational !== undefined && { isOperational: data.isOperational }),
      ...(data.order !== undefined && { order: data.order }),
    },
  });

  revalidatePath("/admin");
}

export async function deleteRole(id: string) {
  await requireAdmin();

  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) throw new Error("Role tidak ditemukan");
  if (role.isCore) throw new Error("Role inti tidak dapat dihapus");

  const userCount = await prisma.user.count({ where: { role: role.name } });
  if (userCount > 0) {
    throw new Error(
      `Tidak dapat menghapus: ${userCount} user masih menggunakan role ini`
    );
  }

  await prisma.role.delete({ where: { id } });
  revalidatePath("/admin");
}
