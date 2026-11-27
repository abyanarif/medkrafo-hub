import { z } from "zod";

const platformEnum = z.enum([
  "INSTAGRAM_FEED",
  "INSTAGRAM_REELS",
  "INSTAGRAM_STORY",
  "TIKTOK",
  "YOUTUBE",
  "TWITTER",
  "WEBSITE",
]);

const contentStatusEnum = z.enum([
  "IDE",
  "PRODUKSI",
  "SCHEDULED",
  "PUBLISHED",
]);

export const createContentSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter"),
  platform: platformEnum,
  contentPillar: z.string().optional(),
  caption: z.string().optional(),
  publishDate: z.string().min(1, "Tanggal tayang wajib diisi"),
  picDesignId: z.string().optional().nullable(),
  picCopywriterId: z.string().optional().nullable(),
});

export const updateContentSchema = z.object({
  title: z.string().min(3).optional(),
  platform: platformEnum.optional(),
  contentPillar: z.string().optional().nullable(),
  caption: z.string().optional().nullable(),
  publishDate: z.string().optional(),
  status: contentStatusEnum.optional(),
  postUrl: z.string().optional().nullable(),
  picDesignId: z.string().optional().nullable(),
  picCopywriterId: z.string().optional().nullable(),
});

export type CreateContentInput = z.infer<typeof createContentSchema>;
export type UpdateContentInput = z.infer<typeof updateContentSchema>;
