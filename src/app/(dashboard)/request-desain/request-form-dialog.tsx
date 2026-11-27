"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { createDesignRequest } from "@/actions/design-request";
import { toast } from "sonner";

const departments = [
  "Akademik",
  "Keilmuan",
  "Sosial & Masyarakat",
  "PSDM",
  "Media & Kreatif",
  "Kepanitiaan",
  "BEM",
  "Himpunan",
  "Lainnya",
];

export function RequestFormDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState("");
  const [requesterName, setRequesterName] = useState("");
  const [requesterDept, setRequesterDept] = useState("");
  const [format, setFormat] = useState("");
  const [brief, setBrief] = useState("");
  const [referenceUrl, setReferenceUrl] = useState("");
  const [deadline, setDeadline] = useState("");

  const resetForm = () => {
    setTitle("");
    setRequesterName("");
    setRequesterDept("");
    setFormat("");
    setBrief("");
    setReferenceUrl("");
    setDeadline("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await createDesignRequest({
        title,
        requesterName,
        requesterDept,
        format: format || undefined,
        brief,
        referenceUrl: referenceUrl || undefined,
        deadline,
      });
      resetForm();
      onOpenChange(false);
      toast.success("Request desain berhasil diajukan");
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Ajukan Request Desain</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Judul Desain</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Poster Seminar Nasional..."
              required
              minLength={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="requesterName">Nama Pemohon</Label>
              <Input
                id="requesterName"
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
                placeholder="Ahmad Fauzan"
                required
                minLength={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="requesterDept">Departemen Asal</Label>
              <Select value={requesterDept} onValueChange={(v) => setRequesterDept(v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih departemen" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="format">Ukuran/Format</Label>
            <Input
              id="format"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              placeholder="1080x1080, A3 Portrait, 1920x1080..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="brief">Brief Desain</Label>
            <Textarea
              id="brief"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Jelaskan kebutuhan desain secara detail..."
              required
              minLength={10}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="referenceUrl">Link Referensi (opsional)</Label>
            <Input
              id="referenceUrl"
              value={referenceUrl}
              onChange={(e) => setReferenceUrl(e.target.value)}
              placeholder="https://..."
              type="url"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="deadline">Deadline</Label>
            <Input
              id="deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Mengirim..." : "Kirim Request"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
