"use client";

import { useState, useTransition } from "react";
import { format } from "date-fns";
import { useRole } from "@/lib/role-context";
import { cn } from "@/lib/utils";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, Pencil, Trash2, FileText } from "lucide-react";
import { createSop, updateSop, deleteSop } from "@/actions/sop";
import type { SopDocument, User } from "@/generated/prisma/client";

type SopWithUser = SopDocument & { updatedBy: User | null };

const CATEGORY_LABELS: Record<string, string> = {
  ALUR_REQUEST: "Alur Request",
  STANDAR_PUBLIKASI: "Standar Publikasi",
  INVENTARIS_ALAT: "Inventaris Alat",
};

const CATEGORY_COLORS: Record<string, string> = {
  ALUR_REQUEST: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  STANDAR_PUBLIKASI: "bg-green-500/15 text-green-700 dark:text-green-400",
  INVENTARIS_ALAT: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
};

export function SopClient({ documents }: { documents: SopWithUser[] }) {
  const { role } = useRole();
  const [filter, setFilter] = useState("SEMUA");
  const [selectedId, setSelectedId] = useState<string | null>(
    documents[0]?.id ?? null
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editData, setEditData] = useState<SopWithUser | null>(null);
  const [pending, startTransition] = useTransition();

  const filtered =
    filter === "SEMUA"
      ? documents
      : documents.filter((d) => d.category === filter);

  const selectedDoc = documents.find((d) => d.id === selectedId);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      if (editData) {
        await updateSop(editData.id, formData);
      } else {
        await createSop(formData);
      }
      setDialogOpen(false);
      setEditData(null);
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteSop(id);
      if (selectedId === id) setSelectedId(null);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">SOP Departemen</h1>
          <p className="text-sm text-muted-foreground">
            Standar Operasional Prosedur Media & Kreatif
          </p>
        </div>
        {role === "BPH" && (
          <Button
            size="sm"
            onClick={() => {
              setEditData(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Tambah SOP
          </Button>
        )}
      </div>

      <Tabs defaultValue="SEMUA" onValueChange={(v) => setFilter(v ?? "")}>
        <TabsList>
          <TabsTrigger value="SEMUA">Semua</TabsTrigger>
          <TabsTrigger value="ALUR_REQUEST">Alur Request</TabsTrigger>
          <TabsTrigger value="STANDAR_PUBLIKASI">Standar Publikasi</TabsTrigger>
          <TabsTrigger value="INVENTARIS_ALAT">Inventaris Alat</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        {/* SOP List */}
        <ScrollArea className="h-[calc(100vh-280px)] rounded-lg border bg-card">
          <div className="p-2 space-y-1">
            {filtered.length === 0 && (
              <p className="p-4 text-center text-sm text-muted-foreground">
                Belum ada SOP.
              </p>
            )}
            {filtered.map((doc) => (
              <button
                key={doc.id}
                onClick={() => setSelectedId(doc.id)}
                className={cn(
                  "flex w-full flex-col items-start gap-1 rounded-md px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted",
                  selectedId === doc.id && "bg-primary/10"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-medium line-clamp-1">{doc.title}</span>
                  {role === "BPH" && (
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditData(doc);
                          setDialogOpen(true);
                        }}
                        className="p-1 rounded hover:bg-muted-foreground/20"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(doc.id);
                        }}
                        className="p-1 rounded hover:bg-destructive/20 text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={cn("text-[10px]", CATEGORY_COLORS[doc.category])}
                  >
                    {CATEGORY_LABELS[doc.category]}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    {format(new Date(doc.updatedAt), "dd MMM yyyy")}
                  </span>
                </div>
                {doc.updatedBy && (
                  <span className="text-[10px] text-muted-foreground">
                    Oleh: {doc.updatedBy.name}
                  </span>
                )}
              </button>
            ))}
          </div>
        </ScrollArea>

        {/* Content Viewer */}
        <div className="rounded-lg border bg-card p-4 sm:p-6">
          {selectedDoc ? (
            <ScrollArea className="h-[calc(100vh-280px)]">
              <MarkdownRenderer content={selectedDoc.content} />
            </ScrollArea>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <FileText className="h-10 w-10" />
              <p>Pilih SOP untuk melihat isinya</p>
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditData(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editData ? "Edit SOP" : "Tambah SOP Baru"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sop-title">Judul</Label>
              <Input
                id="sop-title"
                name="title"
                defaultValue={editData?.title}
                required
                placeholder="Judul SOP..."
              />
            </div>
            <div className="space-y-2">
              <Label>Kategori</Label>
              <Select
                name="category"
                defaultValue={editData?.category || "ALUR_REQUEST"}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALUR_REQUEST">Alur Request</SelectItem>
                  <SelectItem value="STANDAR_PUBLIKASI">
                    Standar Publikasi
                  </SelectItem>
                  <SelectItem value="INVENTARIS_ALAT">
                    Inventaris Alat
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sop-content">
                Konten <span className="text-muted-foreground">(Markdown)</span>
              </Label>
              <Textarea
                id="sop-content"
                name="content"
                defaultValue={editData?.content}
                required
                rows={12}
                placeholder="Tulis konten SOP dalam format Markdown..."
                className="font-mono text-xs"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sop-fileUrl">Link File/Lampiran (Opsional)</Label>
              <Input
                id="sop-fileUrl"
                name="fileUrl"
                defaultValue={editData?.fileUrl || ""}
                placeholder="https://..."
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={pending} size="sm">
                {pending
                  ? "Menyimpan..."
                  : editData
                    ? "Simpan Perubahan"
                    : "Tambah SOP"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
