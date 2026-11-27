"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { sopSchema } from "@/lib/validations/sop";

export async function getSopDocuments() {
  return prisma.sopDocument.findMany({
    include: { updatedBy: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function createSop(formData: FormData) {
  const raw = {
    title: formData.get("title") as string,
    category: formData.get("category") as string,
    content: formData.get("content") as string,
    fileUrl: (formData.get("fileUrl") as string) || undefined,
  };

  const parsed = sopSchema.parse(raw);

  await prisma.sopDocument.create({
    data: {
      title: parsed.title,
      category: parsed.category as "ALUR_REQUEST" | "STANDAR_PUBLIKASI" | "INVENTARIS_ALAT",
      content: parsed.content,
      fileUrl: parsed.fileUrl,
    },
  });

  revalidatePath("/sop");
}

export async function updateSop(id: string, formData: FormData) {
  const raw = {
    title: formData.get("title") as string,
    category: formData.get("category") as string,
    content: formData.get("content") as string,
    fileUrl: (formData.get("fileUrl") as string) || undefined,
  };

  const parsed = sopSchema.parse(raw);

  await prisma.sopDocument.update({
    where: { id },
    data: {
      title: parsed.title,
      category: parsed.category as "ALUR_REQUEST" | "STANDAR_PUBLIKASI" | "INVENTARIS_ALAT",
      content: parsed.content,
      fileUrl: parsed.fileUrl,
    },
  });

  revalidatePath("/sop");
}

export async function deleteSop(id: string) {
  await prisma.sopDocument.delete({ where: { id } });
  revalidatePath("/sop");
}
