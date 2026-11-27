import { z } from "zod";

export const jobdeskSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter"),
  category: z.string().min(1, "Kategori wajib diisi"),
  description: z.string().optional(),
  deadline: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  picId: z.string().optional(),
});

export type JobdeskFormData = z.infer<typeof jobdeskSchema>;
