"use client";

import { useTransition } from "react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createCalendarEvent, updateCalendarEvent } from "@/actions/calendar";
import { toast } from "sonner";
import type { CalendarEvent } from "@prisma/client";

const PRESET_COLORS = [
  { label: "Biru", value: "#3b82f6" },
  { label: "Merah", value: "#ef4444" },
  { label: "Hijau", value: "#10b981" },
  { label: "Ungu", value: "#8b5cf6" },
  { label: "Kuning", value: "#f59e0b" },
  { label: "Cyan", value: "#0ea5e9" },
  { label: "Pink", value: "#ec4899" },
  { label: "Abu-abu", value: "#64748b" },
];

export function EventDialog({
  open,
  onOpenChange,
  editData,
  prefilledDate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editData?: CalendarEvent;
  prefilledDate?: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const isEdit = !!editData;

  const defaultStart = editData
    ? format(new Date(editData.startDate), "yyyy-MM-dd'T'HH:mm")
    : prefilledDate
      ? `${prefilledDate}T09:00`
      : "";

  const defaultEnd = editData
    ? format(new Date(editData.endDate), "yyyy-MM-dd'T'HH:mm")
    : prefilledDate
      ? `${prefilledDate}T17:00`
      : "";

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      if (isEdit && editData) {
        await updateCalendarEvent(editData.id, formData);
        toast.success("Event berhasil diperbarui");
      } else {
        await createCalendarEvent(formData);
        toast.success("Event berhasil ditambahkan");
      }
      onOpenChange(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Event" : "Tambah Event Baru"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Judul Event</Label>
            <Input
              id="title"
              name="title"
              defaultValue={editData?.title}
              required
              placeholder="Nama event..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Deskripsi</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={editData?.description || ""}
              placeholder="Deskripsi event (opsional)..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="startDate">Mulai</Label>
              <Input
                id="startDate"
                name="startDate"
                type="datetime-local"
                defaultValue={defaultStart}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">Selesai</Label>
              <Input
                id="endDate"
                name="endDate"
                type="datetime-local"
                defaultValue={defaultEnd}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Scope</Label>
            <Select
              name="scope"
              defaultValue={editData?.scope || "MEDKRAFO"}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MEDKRAFO">Kalender Medkrafo</SelectItem>
                <SelectItem value="DEPARTEMEN">Kalender Departemen</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Warna</Label>
            <Select
              name="colorCode"
              defaultValue={editData?.colorCode || "#3b82f6"}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRESET_COLORS.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    <span className="flex items-center gap-2">
                      <span
                        className="inline-block h-3 w-3 rounded-full"
                        style={{ backgroundColor: c.value }}
                      />
                      {c.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={pending} size="sm">
              {pending ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambah Event"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
