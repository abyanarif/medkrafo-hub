"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  createContentSchema,
  updateContentSchema,
  type CreateContentInput,
  type UpdateContentInput,
} from "@/lib/validations/content";
import type { Platform, ContentStatus } from "@/generated/prisma/client";

export async function getContentSchedules(filters?: {
  platform?: Platform;
  status?: ContentStatus;
  search?: string;
}) {
  return prisma.contentSchedule.findMany({
    include: { picDesign: true, picCopywriter: true, jobdesk: true },
    where: {
      ...(filters?.platform && { platform: filters.platform }),
      ...(filters?.status && { status: filters.status }),
      ...(filters?.search && {
        title: { contains: filters.search, mode: "insensitive" as const },
      }),
    },
    orderBy: { publishDate: "asc" },
  });
}

export async function createContent(input: CreateContentInput) {
  const data = createContentSchema.parse(input);
  await prisma.contentSchedule.create({
    data: {
      title: data.title,
      platform: data.platform as Platform,
      contentPillar: data.contentPillar || null,
      caption: data.caption || null,
      publishDate: new Date(data.publishDate),
      picDesignId: data.picDesignId || null,
      picCopywriterId: data.picCopywriterId || null,
    },
  });
  revalidatePath("/konten");
}

export async function updateContent(id: string, input: UpdateContentInput) {
  const data = updateContentSchema.parse(input);
  await prisma.contentSchedule.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.platform !== undefined && {
        platform: data.platform as Platform,
      }),
      ...(data.contentPillar !== undefined && {
        contentPillar: data.contentPillar,
      }),
      ...(data.caption !== undefined && { caption: data.caption }),
      ...(data.publishDate !== undefined && {
        publishDate: new Date(data.publishDate),
      }),
      ...(data.status !== undefined && {
        status: data.status as ContentStatus,
      }),
      ...(data.postUrl !== undefined && { postUrl: data.postUrl }),
      ...(data.picDesignId !== undefined && { picDesignId: data.picDesignId }),
      ...(data.picCopywriterId !== undefined && {
        picCopywriterId: data.picCopywriterId,
      }),
    },
  });
  revalidatePath("/konten");
}

export async function deleteContent(id: string) {
  await prisma.contentSchedule.delete({ where: { id } });
  revalidatePath("/konten");
}
