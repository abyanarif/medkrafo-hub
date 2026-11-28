import { z } from "zod";

export const staffSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  nim: z.string().optional(),
  email: z.string().email("Format email tidak valid"),
  role: z.enum(["ADMIN", "BPH", "STAFF"]),
  position: z
    .enum([
      "KADEP",
      "WAKADEP",
      "SEKRETARIS",
      "BENDAHARA",
      "STAFF_AHLI",
      "STAFF_MUDA",
    ])
    .optional(),
  specialty: z
    .enum(["DESAIN_GRAFIS", "VIDEO_EDITOR", "FOTOGRAFER", "COPYWRITER"])
    .optional(),
  contact: z.string().optional(),
  isActive: z.boolean().optional(),
});

export type StaffFormData = z.infer<typeof staffSchema>;
