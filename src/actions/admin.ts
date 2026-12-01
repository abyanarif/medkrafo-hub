"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { createAuditLog } from "@/actions/audit-log";
import { getSystemSetting } from "@/actions/system-settings";

async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    throw new Error("Unauthorized: Admin only");
  }
  return session;
}

export async function getPendingUsers() {
  await requireAdmin();
  return prisma.user.findMany({
    where: { accountStatus: "PENDING" },
    orderBy: { createdAt: "desc" },
  });
}

export async function getResetRequests() {
  await requireAdmin();
  return prisma.user.findMany({
    where: { resetRequested: true },
    orderBy: { resetRequestedAt: "desc" },
  });
}

export async function approveUser(userId: string, role = "STAFF") {
  await requireAdmin();
  await prisma.user.update({
    where: { id: userId },
    data: { accountStatus: "APPROVED", role },
  });
  await createAuditLog({ action: "APPROVE_USER", entityType: "user", entityId: userId, details: `Role: ${role}` });
  revalidatePath("/admin");
  revalidatePath("/tim");
}

export async function rejectUser(userId: string) {
  await requireAdmin();
  await prisma.user.update({
    where: { id: userId },
    data: { accountStatus: "REJECTED" },
  });
  await createAuditLog({ action: "REJECT_USER", entityType: "user", entityId: userId });
  revalidatePath("/admin");
}

export async function resetUserPassword(userId: string, newPassword: string) {
  await requireAdmin();
  if (newPassword.length < 6) throw new Error("Password minimal 6 karakter");
  const hashed = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: {
      password: hashed,
      resetRequested: false,
      resetRequestedAt: null,
    },
  });
  await createAuditLog({ action: "RESET_PASSWORD", entityType: "user", entityId: userId });
  revalidatePath("/admin");
}

export async function adminCreateUser(data: {
  name: string;
  username: string;
  password: string;
  role: string;
  nim?: string;
  email?: string;
  position?: string;
  specialty?: string;
  contact?: string;
}) {
  await requireAdmin();
  if (!/^[a-zA-Z0-9._-]+$/.test(data.username)) {
    throw new Error("Username hanya boleh huruf, angka, titik, dash, underscore");
  }
  if (data.username.length < 3) {
    throw new Error("Username minimal 3 karakter");
  }
  const existing = await prisma.user.findUnique({
    where: { username: data.username },
  });
  if (existing) throw new Error("Username sudah dipakai");

  const hashed = await bcrypt.hash(data.password, 10);
  const orgDept = await getSystemSetting("org_department");
  await prisma.user.create({
    data: {
      name: data.name,
      username: data.username,
      email: data.email || null,
      password: hashed,
      role: data.role,
      accountStatus: "APPROVED",
      nim: data.nim || null,
      position: data.position as never,
      specialty: data.specialty as never,
      contact: data.contact || null,
      division: orgDept || "Media & Kreatif",
    },
  });
  await createAuditLog({ action: "CREATE_USER", entityType: "user", details: `Username: ${data.username}, Role: ${data.role}` });
  revalidatePath("/admin");
  revalidatePath("/tim");
}

export async function adminUpdateUser(
  userId: string,
  data: {
    name?: string;
    email?: string;
    role?: string;
    position?: string;
    specialty?: string;
    contact?: string;
    isActive?: boolean;
  }
) {
  await requireAdmin();
  await prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.email !== undefined && { email: data.email }),
      ...(data.role !== undefined && { role: data.role }),
      ...(data.position !== undefined && { position: data.position as never }),
      ...(data.specialty !== undefined && {
        specialty: data.specialty as never,
      }),
      ...(data.contact !== undefined && { contact: data.contact }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
  });
  await createAuditLog({ action: "UPDATE_USER", entityType: "user", entityId: userId });
  revalidatePath("/admin");
  revalidatePath("/tim");
}

export async function adminDeleteUser(userId: string) {
  await requireAdmin();
  await prisma.user.delete({ where: { id: userId } });
  await createAuditLog({ action: "DELETE_USER", entityType: "user", entityId: userId });
  revalidatePath("/admin");
  revalidatePath("/tim");
}

export async function adminDeleteItem(
  model: "designRequest" | "contentSchedule" | "calendarEvent" | "sopDocument" | "moodboardItem" | "jobdesk",
  id: string
) {
  await requireAdmin();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (prisma[model] as any).delete({ where: { id } });
  await createAuditLog({ action: "DELETE_ITEM", entityType: model, entityId: id });
  revalidatePath("/");
}

export async function getAdminStats() {
  await requireAdmin();
  const [pending, resetRequests, totalUsers, activeUsers] = await Promise.all([
    prisma.user.count({ where: { accountStatus: "PENDING" } }),
    prisma.user.count({ where: { resetRequested: true } }),
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true, accountStatus: "APPROVED" } }),
  ]);
  return { pending, resetRequests, totalUsers, activeUsers };
}

export async function getAllUsersAdmin() {
  await requireAdmin();
  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      username: true,
      nim: true,
      email: true,
      role: true,
      accountStatus: true,
      position: true,
      specialty: true,
      contact: true,
      isActive: true,
      resetRequested: true,
      resetRequestedAt: true,
      createdAt: true,
    },
  });
}
