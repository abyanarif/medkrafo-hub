import { z } from "zod";

export const moodboardSchema = z.object({
  title: z.string().min(2, "Judul minimal 2 karakter"),
  category: z.string().min(2, "Kategori minimal 2 karakter"),
  imageUrl: z.string().url("URL gambar tidak valid"),
  sourceUrl: z.union([z.string().url(), z.literal("")]).optional(),
  colorPalette: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/, "Format hex tidak valid")),
  notes: z.string().optional(),
});

export type MoodboardInput = z.infer<typeof moodboardSchema>;
