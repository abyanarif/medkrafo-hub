"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Palette, CheckCircle2, Upload, Link } from "lucide-react";
import { createDesignRequest } from "@/actions/design-request";
import { uploadFile, MAX_FILE_SIZE } from "@/lib/supabase";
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

export default function PublicRequestPage() {
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);
  const [title, setTitle] = useState("");
  const [requesterName, setRequesterName] = useState("");
  const [requesterDept, setRequesterDept] = useState("");
  const [format, setFormat] = useState("");
  const [brief, setBrief] = useState("");
  const [referenceUrl, setReferenceUrl] = useState("");
  const [deadline, setDeadline] = useState("");
  const [refMode, setRefMode] = useState<"url" | "upload">("url");
  const [refFile, setRefFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleRefFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      toast.error("Ukuran file melebihi batas maksimum 5MB");
      e.target.value = "";
      return;
    }
    setRefFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        let finalRefUrl = referenceUrl || undefined;
        if (refMode === "upload" && refFile) {
          setUploading(true);
          finalRefUrl = await uploadFile(refFile, "references");
          setUploading(false);
        }

        await createDesignRequest({
          title,
          requesterName,
          requesterDept,
          format: format || undefined,
          brief,
          referenceUrl: finalRefUrl,
          deadline,
        });
        setSubmitted(true);
        toast.success("Request desain berhasil dikirim!");
      } catch (err) {
        setUploading(false);
        toast.error(err instanceof Error ? err.message : "Gagal mengupload file");
      }
    });
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6 space-y-4">
            <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
            <h2 className="text-xl font-bold">Request Terkirim!</h2>
            <p className="text-muted-foreground">
              Request desain Anda telah masuk ke antrean Medkrafo. Tim kami akan
              segera memproses permintaan Anda.
            </p>
            <Button onClick={() => setSubmitted(false)} variant="outline">
              Kirim Request Lain
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <Palette className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-xl">
            Form Pengajuan Request Desain
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Departemen Media & Kreatif (Medkrafo)
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Judul Desain *</Label>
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
                <Label htmlFor="name">Nama Pemohon *</Label>
                <Input
                  id="name"
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder="Nama lengkap"
                  required
                  minLength={2}
                />
              </div>
              <div className="space-y-2">
                <Label>Departemen Asal *</Label>
                <Select value={requesterDept} onValueChange={(v) => setRequesterDept(v ?? "")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih" />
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
                placeholder="1080x1080, A3 Portrait, dll."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="brief">Brief Desain *</Label>
              <Textarea
                id="brief"
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="Jelaskan kebutuhan desain secara detail: warna, gaya, teks yang harus ada, dll."
                required
                minLength={10}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label>Referensi (Opsional)</Label>
              <div className="flex gap-1 mb-2">
                <Button
                  type="button"
                  variant={refMode === "url" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRefMode("url")}
                >
                  <Link className="mr-1.5 h-3.5 w-3.5" />
                  URL
                </Button>
                <Button
                  type="button"
                  variant={refMode === "upload" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRefMode("upload")}
                >
                  <Upload className="mr-1.5 h-3.5 w-3.5" />
                  Upload
                </Button>
              </div>
              {refMode === "url" ? (
                <Input
                  id="ref"
                  value={referenceUrl}
                  onChange={(e) => setReferenceUrl(e.target.value)}
                  placeholder="https://..."
                  type="url"
                />
              ) : (
                <>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleRefFileChange}
                  />
                  <p className="text-xs text-muted-foreground">Maks. 5MB (JPG, PNG, WebP)</p>
                </>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="deadline">Deadline *</Label>
              <Input
                id="deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">
                Minimal H-5 sebelum tanggal pakai
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={isPending || uploading}>
              {uploading ? "Mengupload..." : isPending ? "Mengirim..." : "Kirim Request Desain"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
