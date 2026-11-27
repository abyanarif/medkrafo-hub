import { z } from "zod";

export const calendarEventSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter"),
  description: z.string().optional(),
  startDate: z.string().min(1, "Tanggal mulai wajib diisi"),
  endDate: z.string().min(1, "Tanggal selesai wajib diisi"),
  scope: z.enum(["MEDKRAFO", "DEPARTEMEN"]),
  colorCode: z.string().optional(),
});

export type CalendarEventInput = z.infer<typeof calendarEventSchema>;
