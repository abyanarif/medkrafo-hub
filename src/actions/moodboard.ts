"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { moodboardSchema } from "@/lib/validations/moodboard";

export async function getMoodboardItems() {
  return prisma.moodboardItem.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function createMoodboardItem(formData: FormData) {
  const raw = {
    title: formData.get("title") as string,
    category: formData.get("category") as string,
    imageUrl: formData.get("imageUrl") as string,
    sourceUrl: (formData.get("sourceUrl") as string) || undefined,
    colorPalette: JSON.parse((formData.get("colorPalette") as string) || "[]"),
    notes: (formData.get("notes") as string) || undefined,
  };

  const parsed = moodboardSchema.parse(raw);

  await prisma.moodboardItem.create({
    data: {
      title: parsed.title,
      category: parsed.category,
      imageUrl: parsed.imageUrl,
      sourceUrl: parsed.sourceUrl || null,
      colorPalette: parsed.colorPalette,
      notes: parsed.notes,
    },
  });

  revalidatePath("/moodboard");
}

export async function updateMoodboardItem(id: string, formData: FormData) {
  const raw = {
    title: formData.get("title") as string,
    category: formData.get("category") as string,
    imageUrl: formData.get("imageUrl") as string,
    sourceUrl: (formData.get("sourceUrl") as string) || undefined,
    colorPalette: JSON.parse((formData.get("colorPalette") as string) || "[]"),
    notes: (formData.get("notes") as string) || undefined,
  };

  const parsed = moodboardSchema.parse(raw);

  await prisma.moodboardItem.update({
    where: { id },
    data: {
      title: parsed.title,
      category: parsed.category,
      imageUrl: parsed.imageUrl,
      sourceUrl: parsed.sourceUrl || null,
      colorPalette: parsed.colorPalette,
      notes: parsed.notes,
    },
  });

  revalidatePath("/moodboard");
}

export async function deleteMoodboardItem(id: string) {
  await prisma.moodboardItem.delete({ where: { id } });
  revalidatePath("/moodboard");
}
