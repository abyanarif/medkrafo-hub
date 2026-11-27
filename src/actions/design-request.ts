"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  createDesignRequestSchema,
  updateDesignRequestStatusSchema,
  type CreateDesignRequestInput,
  type UpdateDesignRequestStatusInput,
} from "@/lib/validations/design-request";

export async function getDesignRequests() {
  return prisma.designRequest.findMany({
    include: { pic: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function createDesignRequest(input: CreateDesignRequestInput) {
  const data = createDesignRequestSchema.parse(input);
  await prisma.designRequest.create({
    data: {
      title: data.title,
      requesterName: data.requesterName,
      requesterDept: data.requesterDept,
      format: data.format || null,
      brief: data.brief,
      referenceUrl: data.referenceUrl || null,
      deadline: new Date(data.deadline),
    },
  });
  revalidatePath("/request-desain");
}

export async function updateDesignRequestStatus(
  id: string,
  input: UpdateDesignRequestStatusInput
) {
  const data = updateDesignRequestStatusSchema.parse(input);
  await prisma.designRequest.update({
    where: { id },
    data: {
      status: data.status,
      picId: data.picId,
      revisionNotes: data.revisionNotes,
      resultUrl: data.resultUrl,
    },
  });
  revalidatePath("/request-desain");
}

export async function deleteDesignRequest(id: string) {
  await prisma.designRequest.delete({ where: { id } });
  revalidatePath("/request-desain");
}
