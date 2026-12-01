"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2, ExternalLink, Search } from "lucide-react";
import {
  createContent,
  updateContent,
  deleteContent,
} from "@/actions/content";
import type { ContentStatus, Platform } from "@prisma/client";

type User = {
  id: string;
  name: string;
};

type Schedule = {
  id: string;
  title: string;
  platform: Platform;
  contentPillar: string | null;
  caption: string | null;
  publishDate: string;
  status: ContentStatus;
  postUrl: string | null;
  picDesignId: string | null;
  picCopywriterId: string | null;
  picDesign: User | null;
  picCopywriter: User | null;
};

const platformLabels: Record<Platform, string> = {
  INSTAGRAM_FEED: "IG Feed",
  INSTAGRAM_REELS: "IG Reels",
  INSTAGRAM_STORY: "IG Story",
  TIKTOK: "TikTok",
  YOUTUBE: "YouTube",
  TWITTER: "Twitter",
  WEBSITE: "Website",
};

const platformColors: Record<Platform, string> = {
  INSTAGRAM_FEED: "bg-pink-500/15 text-pink-700 dark:text-pink-300",
  INSTAGRAM_REELS: "bg-purple-500/15 text-purple-700 dark:text-purple-300",
  INSTAGRAM_STORY: "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300",
  TIKTOK: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
  YOUTUBE: "bg-red-500/15 text-red-700 dark:text-red-300",
  TWITTER: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  WEBSITE: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};

const statusLabels: Record<ContentStatus, string> = {
  IDE: "Ide",
  PRODUKSI: "Produksi",
  SCHEDULED: "Scheduled",
  PUBLISHED: "Published",
};

const statusColors: Record<ContentStatus, string> = {
  IDE: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
  PRODUKSI: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  SCHEDULED: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  PUBLISHED: "bg-green-500/15 text-green-700 dark:text-green-300",
};

const allPlatforms: Platform[] = [
  "INSTAGRAM_FEED",
  "INSTAGRAM_REELS",
  "INSTAGRAM_STORY",
  "TIKTOK",
  "YOUTUBE",
  "TWITTER",
  "WEBSITE",
];

const allStatuses: ContentStatus[] = ["IDE", "PRODUKSI", "SCHEDULED", "PUBLISHED"];

export function ContentClient({
  schedules,
  users,
}: {
  schedules: Schedule[];
  users: User[];
}) {
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Schedule | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState<Platform>("INSTAGRAM_FEED");
  const [contentPillar, setContentPillar] = useState("");
  const [caption, setCaption] = useState("");
  const [publishDate, setPublishDate] = useState("");
  const [status, setStatus] = useState<ContentStatus>("IDE");
  const [postUrl, setPostUrl] = useState("");
  const [picDesignId, setPicDesignId] = useState("");
  const [picCopywriterId, setPicCopywriterId] = useState("");

  const filtered = schedules.filter((s) => {
    if (search && !s.title.toLowerCase().includes(search.toLowerCase()))
      return false;
    if (platformFilter !== "ALL" && s.platform !== platformFilter) return false;
    if (statusFilter !== "ALL" && s.status !== statusFilter) return false;
    return true;
  });

  const resetForm = () => {
    setTitle("");
    setPlatform("INSTAGRAM_FEED");
    setContentPillar("");
    setCaption("");
    setPublishDate("");
    setStatus("IDE");
    setPostUrl("");
    setPicDesignId("");
    setPicCopywriterId("");
    setEditing(null);
  };

  const openCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (s: Schedule) => {
    setEditing(s);
    setTitle(s.title);
    setPlatform(s.platform);
    setContentPillar(s.contentPillar ?? "");
    setCaption(s.caption ?? "");
    setPublishDate(s.publishDate.split("T")[0]);
    setStatus(s.status);
    setPostUrl(s.postUrl ?? "");
    setPicDesignId(s.picDesignId ?? "");
    setPicCopywriterId(s.picCopywriterId ?? "");
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const data = {
        title,
        platform,
        contentPillar: contentPillar || undefined,
        caption: caption || undefined,
        publishDate,
        status,
        postUrl: postUrl || undefined,
        picDesignId: picDesignId || undefined,
        picCopywriterId: picCopywriterId || undefined,
      };

      if (editing) {
        await updateContent(editing.id, data);
        toast.success("Jadwal konten diperbarui");
      } else {
        await createContent(data);
        toast.success("Jadwal konten berhasil dibuat");
      }
      setDialogOpen(false);
      resetForm();
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteContent(id);
      toast.success("Jadwal konten dihapus");
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Content Planner</h1>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4 mr-1" />
          Tambah Konten
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari judul konten..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={platformFilter} onValueChange={(v) => setPlatformFilter(v ?? "")}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Platform" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua Platform</SelectItem>
            {allPlatforms.map((p) => (
              <SelectItem key={p} value={p}>
                {platformLabels[p]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? "")}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua Status</SelectItem>
            {allStatuses.map((s) => (
              <SelectItem key={s} value={s}>
                {statusLabels[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Judul</TableHead>
              <TableHead>Platform</TableHead>
              <TableHead className="hidden md:table-cell">Pilar</TableHead>
              <TableHead className="hidden lg:table-cell">PIC Desain</TableHead>
              <TableHead className="hidden lg:table-cell">PIC Copy</TableHead>
              <TableHead>Tgl Tayang</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium max-w-[200px] truncate">
                  {s.title}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={platformColors[s.platform]}>
                    {platformLabels[s.platform]}
                  </Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                  {s.contentPillar ?? "-"}
                </TableCell>
                <TableCell className="hidden lg:table-cell text-sm">
                  {s.picDesign?.name ?? "-"}
                </TableCell>
                <TableCell className="hidden lg:table-cell text-sm">
                  {s.picCopywriter?.name ?? "-"}
                </TableCell>
                <TableCell className="text-sm">
                  {new Date(s.publishDate).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={statusColors[s.status]}>
                    {statusLabels[s.status]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {s.postUrl && (
                      <a
                        href={s.postUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </a>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0"
                      onClick={() => openEdit(s)}
                    >
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0"
                      onClick={() => handleDelete(s.id)}
                      disabled={isPending}
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center text-muted-foreground py-8"
                >
                  Belum ada jadwal konten
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Jadwal Konten" : "Tambah Jadwal Konten"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Judul Konten</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Post Recap Workshop..."
                required
                minLength={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Platform</Label>
                <Select
                  value={platform}
                  onValueChange={(v) => setPlatform(v as Platform)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {allPlatforms.map((p) => (
                      <SelectItem key={p} value={p}>
                        {platformLabels[p]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Pilar Konten</Label>
                <Input
                  value={contentPillar}
                  onChange={(e) => setContentPillar(e.target.value)}
                  placeholder="Event Coverage, Edukasi..."
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Caption / Copywriting</Label>
              <Textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Tulis caption konten..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tanggal Tayang</Label>
                <Input
                  type="date"
                  value={publishDate}
                  onChange={(e) => setPublishDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={status}
                  onValueChange={(v) => setStatus(v as ContentStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {allStatuses.map((s) => (
                      <SelectItem key={s} value={s}>
                        {statusLabels[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>PIC Desain</Label>
                <Select value={picDesignId || undefined} onValueChange={(v) => setPicDesignId(v ?? "")}>
                  <SelectTrigger>
                    {picDesignId ? (
                      <span className="truncate">{users.find((u) => u.id === picDesignId)?.name ?? "Pilih PIC"}</span>
                    ) : (
                      <SelectValue placeholder="Pilih PIC" />
                    )}
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Belum ditentukan</SelectItem>
                    {users.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>PIC Copywriter</Label>
                <Select
                  value={picCopywriterId || undefined}
                  onValueChange={(v) => setPicCopywriterId(v ?? "")}
                >
                  <SelectTrigger>
                    {picCopywriterId ? (
                      <span className="truncate">{users.find((u) => u.id === picCopywriterId)?.name ?? "Pilih PIC"}</span>
                    ) : (
                      <SelectValue placeholder="Pilih PIC" />
                    )}
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Belum ditentukan</SelectItem>
                    {users.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Link Postingan (opsional)</Label>
              <Input
                value={postUrl}
                onChange={(e) => setPostUrl(e.target.value)}
                placeholder="https://instagram.com/p/..."
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDialogOpen(false);
                  resetForm();
                }}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Menyimpan..." : editing ? "Simpan" : "Tambah"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
