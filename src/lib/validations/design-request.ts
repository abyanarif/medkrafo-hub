import { z } from "zod";

export const createDesignRequestSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter"),
  requesterName: z.string().min(2, "Nama pemohon minimal 2 karakter"),
  requesterDept: z.string().min(2, "Departemen wajib diisi"),
  format: z.string().optional(),
  brief: z.string().min(10, "Brief minimal 10 karakter"),
  referenceUrl: z
    .string()
    .url("URL tidak valid")
    .or(z.literal(""))
    .optional(),
  deadline: z.string().min(1, "Deadline wajib diisi"),
});

export const updateDesignRequestStatusSchema = z.object({
  status: z.enum(["ANTREAN", "DIKERJAKAN", "REVISI", "SIAP_PUBLISH"]),
  picId: z.string().optional().nullable(),
  revisionNotes: z.string().optional().nullable(),
  resultUrl: z.string().optional().nullable(),
});

export type CreateDesignRequestInput = z.infer<
  typeof createDesignRequestSchema
>;
export type UpdateDesignRequestStatusInput = z.infer<
  typeof updateDesignRequestStatusSchema
>;
