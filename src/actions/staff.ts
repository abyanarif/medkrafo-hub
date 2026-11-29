"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { staffSchema } from "@/lib/validations/staff";
import { getOperationalRoleNames } from "@/actions/roles";
import type { Specialty } from "@prisma/client";

export async function getUsers(filters?: {
  role?: string;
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
  const operationalRoles = await getOperationalRoleNames();
  return prisma.user.findMany({
    where: { role: { in: operationalRoles }, accountStatus: "APPROVED" },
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

export async function createUser(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const raw = {
    name: formData.get("name") as string,
    username: formData.get("username") as string,
    nim: (formData.get("nim") as string) || undefined,
    email: (formData.get("email") as string) || undefined,
    role: formData.get("role") as string,
    position: (formData.get("position") as string) || undefined,
    specialty: (formData.get("specialty") as string) || undefined,
    contact: (formData.get("contact") as string) || undefined,
    isActive: formData.get("isActive") === "true",
  };

  const parsed = staffSchema.parse(raw);

  const defaultPassword = await bcrypt.hash("medkrafo123", 10);

  await prisma.user.create({
    data: {
      name: parsed.name,
      username: parsed.username,
      nim: parsed.nim || null,
      email: parsed.email || null,
      password: defaultPassword,
      role: parsed.role,
      accountStatus: "APPROVED",
      position: parsed.position as never,
      specialty: parsed.specialty as never,
      contact: parsed.contact || null,
      isActive: parsed.isActive ?? true,
    },
  });

  revalidatePath("/tim");
  revalidatePath("/");
}

export async function updateUser(id: string, formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const raw = {
    name: formData.get("name") as string,
    username: formData.get("username") as string,
    nim: (formData.get("nim") as string) || undefined,
    email: (formData.get("email") as string) || undefined,
    role: formData.get("role") as string,
    position: (formData.get("position") as string) || undefined,
    specialty: (formData.get("specialty") as string) || undefined,
    contact: (formData.get("contact") as string) || undefined,
    isActive: formData.get("isActive") === "true",
  };

  const parsed = staffSchema.parse(raw);

  await prisma.user.update({
    where: { id },
    data: {
      name: parsed.name,
      username: parsed.username,
      nim: parsed.nim || null,
      email: parsed.email || null,
      role: parsed.role,
      position: parsed.position as never,
      specialty: parsed.specialty as never,
      contact: parsed.contact || null,
      isActive: parsed.isActive ?? true,
    },
  });

  revalidatePath("/tim");
  revalidatePath("/");
}

export async function toggleUserActive(id: string) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new Error("User not found");

  await prisma.user.update({
    where: { id },
    data: { isActive: !user.isActive },
  });

  revalidatePath("/tim");
  revalidatePath("/");
}

export async function deleteUser(id: string) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") throw new Error("Unauthorized");
  await prisma.user.delete({ where: { id } });
  revalidatePath("/tim");
  revalidatePath("/");
}
