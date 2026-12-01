"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { jobdeskSchema } from "@/lib/validations/jobdesk";

export async function getJobdesks() {
  return prisma.jobdesk.findMany({
    include: { pic: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function createJobdesk(data: {
  title: string;
  category: string;
  description?: string;
  deadline?: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  picId?: string;
}) {
  const parsed = jobdeskSchema.parse(data);
  await prisma.jobdesk.create({
    data: {
      title: parsed.title,
      category: parsed.category,
      description: parsed.description || null,
      deadline: parsed.deadline ? new Date(parsed.deadline) : null,
      priority: parsed.priority,
      picId: parsed.picId || null,
    },
  });
  revalidatePath("/jobdesk");
  revalidatePath("/kalender");
  revalidatePath("/");
}

export async function updateJobdesk(
  id: string,
  data: {
    title?: string;
    category?: string;
    description?: string;
    deadline?: string;
    priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    status?: "BACKLOG" | "IN_PROGRESS" | "DONE";
    picId?: string;
  }
) {
  await prisma.jobdesk.update({
    where: { id },
    data: {
      ...data,
      deadline: data.deadline ? new Date(data.deadline) : undefined,
      picId: data.picId || undefined,
    },
  });
  revalidatePath("/jobdesk");
  revalidatePath("/kalender");
  revalidatePath("/");
}

export async function deleteJobdesk(id: string) {
  await prisma.jobdesk.delete({ where: { id } });
  revalidatePath("/jobdesk");
  revalidatePath("/kalender");
  revalidatePath("/");
}
