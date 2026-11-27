"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { calendarEventSchema } from "@/lib/validations/calendar";

const DEFAULT_COLORS = {
  MEDKRAFO: "#3b82f6",
  DEPARTEMEN: "#6366f1",
};

export async function getCalendarEvents() {
  return prisma.calendarEvent.findMany({
    orderBy: { startDate: "asc" },
  });
}

export async function createCalendarEvent(formData: FormData) {
  const raw = {
    title: formData.get("title") as string,
    description: (formData.get("description") as string) || undefined,
    startDate: formData.get("startDate") as string,
    endDate: formData.get("endDate") as string,
    scope: formData.get("scope") as string,
    colorCode: (formData.get("colorCode") as string) || undefined,
  };

  const parsed = calendarEventSchema.parse(raw);

  await prisma.calendarEvent.create({
    data: {
      title: parsed.title,
      description: parsed.description,
      startDate: new Date(parsed.startDate),
      endDate: new Date(parsed.endDate),
      scope: parsed.scope as "MEDKRAFO" | "DEPARTEMEN",
      colorCode: parsed.colorCode || DEFAULT_COLORS[parsed.scope as keyof typeof DEFAULT_COLORS],
    },
  });

  revalidatePath("/kalender");
}

export async function updateCalendarEvent(id: string, formData: FormData) {
  const raw = {
    title: formData.get("title") as string,
    description: (formData.get("description") as string) || undefined,
    startDate: formData.get("startDate") as string,
    endDate: formData.get("endDate") as string,
    scope: formData.get("scope") as string,
    colorCode: (formData.get("colorCode") as string) || undefined,
  };

  const parsed = calendarEventSchema.parse(raw);

  await prisma.calendarEvent.update({
    where: { id },
    data: {
      title: parsed.title,
      description: parsed.description,
      startDate: new Date(parsed.startDate),
      endDate: new Date(parsed.endDate),
      scope: parsed.scope as "MEDKRAFO" | "DEPARTEMEN",
      colorCode: parsed.colorCode || DEFAULT_COLORS[parsed.scope as keyof typeof DEFAULT_COLORS],
    },
  });

  revalidatePath("/kalender");
}

export async function deleteCalendarEvent(id: string) {
  await prisma.calendarEvent.delete({ where: { id } });
  revalidatePath("/kalender");
}
