import { z } from "zod";

export const sopSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter"),
  category: z.enum(["ALUR_REQUEST", "STANDAR_PUBLIKASI", "INVENTARIS_ALAT"]),
  content: z.string().min(10, "Konten minimal 10 karakter"),
  fileUrl: z.string().optional(),
});

export type SopInput = z.infer<typeof sopSchema>;
