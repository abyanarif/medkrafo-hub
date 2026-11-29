"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import type { AnnouncementType } from "@prisma/client";

async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    throw new Error("Unauthorized: Admin only");
  }
  return session;
}

const TYPE_PRIORITY: Record<AnnouncementType, number> = {
  URGENT: 0,
  WARNING: 1,
  INFO: 2,
};

export async function getActiveAnnouncements() {
  const now = new Date();
  const announcements = await prisma.announcement.findMany({
    where: {
      isActive: true,
      OR: [{ startsAt: null }, { startsAt: { lte: now } }],
      AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
    },
    orderBy: { createdAt: "desc" },
  });

  return announcements.sort(
    (a, b) => TYPE_PRIORITY[a.type] - TYPE_PRIORITY[b.type]
  );
}

export async function getAllAnnouncements() {
  await requireAdmin();
  return prisma.announcement.findMany({
    include: { createdBy: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function createAnnouncement(data: {
  title: string;
  message: string;
  type: "INFO" | "WARNING" | "URGENT";
  isActive?: boolean;
  startsAt?: string;
  endsAt?: string;
}) {
  const session = await requireAdmin();
  await prisma.announcement.create({
    data: {
      title: data.title,
      message: data.message,
      type: data.type as AnnouncementType,
      isActive: data.isActive ?? true,
      startsAt: data.startsAt ? new Date(data.startsAt) : null,
      endsAt: data.endsAt ? new Date(data.endsAt) : null,
      createdById: session.userId,
    },
  });
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function updateAnnouncement(
  id: string,
  data: {
    title?: string;
    message?: string;
    type?: "INFO" | "WARNING" | "URGENT";
    isActive?: boolean;
    startsAt?: string | null;
    endsAt?: string | null;
  }
) {
  await requireAdmin();
  await prisma.announcement.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.message !== undefined && { message: data.message }),
      ...(data.type !== undefined && { type: data.type as AnnouncementType }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
      ...(data.startsAt !== undefined && {
        startsAt: data.startsAt ? new Date(data.startsAt) : null,
      }),
      ...(data.endsAt !== undefined && {
        endsAt: data.endsAt ? new Date(data.endsAt) : null,
      }),
    },
  });
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function deleteAnnouncement(id: string) {
  await requireAdmin();
  await prisma.announcement.delete({ where: { id } });
  revalidatePath("/admin");
  revalidatePath("/");
}
