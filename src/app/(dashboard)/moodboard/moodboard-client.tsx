"use client";

import { useState, useTransition } from "react";
import Masonry from "react-masonry-css";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Plus, Trash2, Copy, Check, ExternalLink, Upload, Image } from "lucide-react";
import { createMoodboardItem, deleteMoodboardItem } from "@/actions/moodboard";
import { uploadFile, MAX_FILE_SIZE } from "@/lib/supabase";
import type { MoodboardItem } from "@prisma/client";

const breakpointCols = { default: 4, 1100: 3, 700: 2, 500: 1 };

export function MoodboardClient({ items }: { items: MoodboardItem[] }) {
  const [filter, setFilter] = useState("Semua");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<MoodboardItem | null>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [paletteInput, setPaletteInput] = useState("");
  const [imageMode, setImageMode] = useState<"upload" | "url">("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const categories = ["Semua", ...Array.from(new Set(items.map((i) => i.category)))];
  const filtered =
    filter === "Semua" ? items : items.filter((i) => i.category === filter);

  const copyHex = async (hex: string) => {
    await navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      toast.error("Ukuran file melebihi batas maksimum 5MB");
      e.target.value = "";
      return;
    }
    setSelectedFile(file);
    setFilePreview(URL.createObjectURL(file));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const colors = paletteInput
      .split(",")
      .map((c) => c.trim())
      .filter((c) => /^#[0-9a-fA-F]{6}$/.test(c));
    formData.set("colorPalette", JSON.stringify(colors));

    startTransition(async () => {
      try {
        if (imageMode === "upload" && selectedFile) {
          setUploading(true);
          const publicUrl = await uploadFile(selectedFile, "moodboard");
          formData.set("imageUrl", publicUrl);
          setUploading(false);
        }

        await createMoodboardItem(formData);
        setDialogOpen(false);
        setPaletteInput("");
        setSelectedFile(null);
        setFilePreview(null);
        setImageMode("upload");
        toast.success("Item moodboard berhasil ditambahkan");
      } catch (err) {
        setUploading(false);
        toast.error(err instanceof Error ? err.message : "Gagal mengupload file");
      }
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteMoodboardItem(id);
      toast.success("Item moodboard dihapus");
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Moodboard Desain</h1>
          <p className="text-sm text-muted-foreground">
            Referensi visual, tipografi, dan color palette
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={filter} onValueChange={(v) => setFilter(v ?? "")}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            Tambah
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          Belum ada item moodboard.
        </div>
      ) : (
        <Masonry
          breakpointCols={breakpointCols}
          className="flex gap-4 -ml-4"
          columnClassName="pl-4 bg-clip-padding"
        >
          {filtered.map((item) => (
            <Card key={item.id} className="mb-4 overflow-hidden group">
              <button
                className="w-full cursor-pointer"
                onClick={() => setPreviewItem(item)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full object-cover"
                  loading="lazy"
                />
              </button>
              <div className="p-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-sm leading-tight">
                      {item.title}
                    </p>
                    <Badge
                      variant="outline"
                      className="mt-1 text-[10px]"
                    >
                      {item.category}
                    </Badge>
                  </div>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/20 text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {item.notes && (
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {item.notes}
                  </p>
                )}
                {item.colorPalette.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.colorPalette.map((hex) => (
                      <Tooltip key={hex}>
                        <TooltipTrigger>
                          <button
                            onClick={() => copyHex(hex)}
                            className="relative h-6 w-6 rounded-full border border-border shadow-sm transition-transform hover:scale-110"
                            style={{ backgroundColor: hex }}
                          >
                            {copiedHex === hex && (
                              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50">
                                <Check className="h-3 w-3 text-white" />
                              </span>
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <span className="flex items-center gap-1">
                            <Copy className="h-3 w-3" />
                            {copiedHex === hex ? "Copied!" : hex}
                          </span>
                        </TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </Masonry>
      )}

      {/* Image Preview Dialog */}
      <Dialog
        open={!!previewItem}
        onOpenChange={(open) => {
          if (!open) setPreviewItem(null);
        }}
      >
        <DialogContent className="sm:max-w-2xl">
          {previewItem && (
            <>
              <DialogHeader>
                <DialogTitle>{previewItem.title}</DialogTitle>
              </DialogHeader>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewItem.imageUrl}
                alt={previewItem.title}
                className="w-full rounded-md"
              />
              <div className="flex items-center gap-2">
                <Badge variant="outline">{previewItem.category}</Badge>
                {previewItem.sourceUrl && (
                  <a
                    href={previewItem.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Sumber
                  </a>
                )}
              </div>
              {previewItem.notes && (
                <p className="text-sm text-muted-foreground">
                  {previewItem.notes}
                </p>
              )}
              {previewItem.colorPalette.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {previewItem.colorPalette.map((hex) => (
                    <button
                      key={hex}
                      onClick={() => copyHex(hex)}
                      className="flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs transition-colors hover:bg-muted"
                    >
                      <span
                        className="h-4 w-4 rounded-full border"
                        style={{ backgroundColor: hex }}
                      />
                      {hex}
                      {copiedHex === hex ? (
                        <Check className="h-3 w-3 text-green-600" />
                      ) : (
                        <Copy className="h-3 w-3 text-muted-foreground" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Item Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Item Moodboard</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mb-title">Judul</Label>
              <Input
                id="mb-title"
                name="title"
                required
                placeholder="Nama referensi..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mb-category">Kategori</Label>
              <Input
                id="mb-category"
                name="category"
                required
                placeholder="Contoh: Seminar Nasional, Branding..."
              />
            </div>
            <div className="space-y-2">
              <Label>Gambar</Label>
              <div className="flex gap-1 mb-2">
                <Button
                  type="button"
                  variant={imageMode === "upload" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setImageMode("upload")}
                >
                  <Upload className="mr-1.5 h-3.5 w-3.5" />
                  Upload File
                </Button>
                <Button
                  type="button"
                  variant={imageMode === "url" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setImageMode("url")}
                >
                  <Image className="mr-1.5 h-3.5 w-3.5" />
                  URL
                </Button>
              </div>
              {imageMode === "upload" ? (
                <>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    required={!selectedFile}
                  />
                  <p className="text-xs text-muted-foreground">Maks. 5MB (JPG, PNG, WebP)</p>
                  {filePreview && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={filePreview} alt="Preview" className="mt-2 h-24 rounded-md object-cover" />
                  )}
                  <input type="hidden" name="imageUrl" value="" />
                </>
              ) : (
                <Input
                  id="mb-imageUrl"
                  name="imageUrl"
                  type="url"
                  required
                  placeholder="https://..."
                />
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="mb-sourceUrl">URL Sumber (Opsional)</Label>
              <Input
                id="mb-sourceUrl"
                name="sourceUrl"
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mb-palette">
                Color Palette{" "}
                <span className="text-muted-foreground">
                  (hex dipisah koma)
                </span>
              </Label>
              <Input
                id="mb-palette"
                value={paletteInput}
                onChange={(e) => setPaletteInput(e.target.value)}
                placeholder="#667eea, #764ba2, #f093fb"
              />
              {paletteInput && (
                <div className="flex gap-1.5 pt-1">
                  {paletteInput
                    .split(",")
                    .map((c) => c.trim())
                    .filter((c) => /^#[0-9a-fA-F]{6}$/.test(c))
                    .map((hex) => (
                      <span
                        key={hex}
                        className="h-5 w-5 rounded-full border"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="mb-notes">Catatan (Opsional)</Label>
              <Textarea
                id="mb-notes"
                name="notes"
                rows={2}
                placeholder="Catatan referensi..."
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={pending || uploading} size="sm">
                {uploading ? "Mengupload..." : pending ? "Menyimpan..." : "Tambah Item"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
