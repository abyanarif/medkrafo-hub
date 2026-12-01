"use client";

import { useState, useTransition } from "react";
import { createJobdesk, updateJobdesk, deleteJobdesk } from "@/actions/jobdesk";
import { toast } from "sonner";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  User as UserIcon,
  Calendar,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type {
  Jobdesk,
  User,
  JobdeskStatus,
  Priority,
} from "@prisma/client";

type JobdeskWithPic = Jobdesk & { pic: User | null };

const priorityColors: Record<Priority, string> = {
  URGENT: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  HIGH: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  MEDIUM: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  LOW: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400",
};

const statusColors: Record<JobdeskStatus, string> = {
  BACKLOG: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  IN_PROGRESS:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  DONE: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

const statusLabels: Record<JobdeskStatus, string> = {
  BACKLOG: "Backlog",
  IN_PROGRESS: "Dikerjakan",
  DONE: "Selesai",
};

const defaultForm = {
  title: "",
  category: "",
  description: "",
  deadline: "",
  priority: "MEDIUM" as Priority,
  picId: "",
};

export function JobdeskClient({
  jobdesks,
  users,
  categories,
}: {
  jobdesks: JobdeskWithPic[];
  users: User[];
  categories: string[];
}) {
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterPriority, setFilterPriority] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(defaultForm);

  const filtered = jobdesks.filter((j) => {
    if (search && !j.title.toLowerCase().includes(search.toLowerCase()))
      return false;
    if (filterCategory !== "ALL" && j.category !== filterCategory) return false;
    if (filterStatus !== "ALL" && j.status !== filterStatus) return false;
    if (filterPriority !== "ALL" && j.priority !== filterPriority) return false;
    return true;
  });

  function openCreate() {
    setEditingId(null);
    setForm(defaultForm);
    setDialogOpen(true);
  }

  function openEdit(j: JobdeskWithPic) {
    setEditingId(j.id);
    setForm({
      title: j.title,
      category: j.category,
      description: j.description ?? "",
      deadline: j.deadline
        ? new Date(j.deadline).toISOString().split("T")[0]
        : "",
      priority: j.priority,
      picId: j.picId ?? "",
    });
    setDialogOpen(true);
  }

  function handleSubmit() {
    startTransition(async () => {
      if (editingId) {
        await updateJobdesk(editingId, {
          title: form.title,
          category: form.category,
          description: form.description || undefined,
          deadline: form.deadline || undefined,
          priority: form.priority,
          picId: form.picId || undefined,
        });
        toast.success("Jobdesk diperbarui");
      } else {
        await createJobdesk({
          title: form.title,
          category: form.category,
          description: form.description || undefined,
          deadline: form.deadline || undefined,
          priority: form.priority,
          picId: form.picId || undefined,
        });
        toast.success("Jobdesk berhasil dibuat");
      }
      setDialogOpen(false);
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Hapus jobdesk ini?")) return;
    startTransition(async () => {
      await deleteJobdesk(id);
      toast.success("Jobdesk dihapus");
    });
  }

  function handleStatusChange(id: string, status: JobdeskStatus) {
    startTransition(async () => {
      await updateJobdesk(id, { status });
      toast.success("Status diperbarui");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Manajemen Jobdesk</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger>
              <Button onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Tambah Jobdesk
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? "Edit Jobdesk" : "Tambah Jobdesk Baru"}
                </DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Judul</Label>
                  <Input
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="Judul jobdesk"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Kategori</Label>
                  <Select
                    value={form.category}
                    onValueChange={(v) => setForm({ ...form, category: v ?? "" })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kategori" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Deskripsi</Label>
                  <Textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Deskripsi (opsional)"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Deadline</Label>
                    <Input
                      type="date"
                      value={form.deadline}
                      onChange={(e) =>
                        setForm({ ...form, deadline: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Prioritas</Label>
                    <Select
                      value={form.priority}
                      onValueChange={(v) =>
                        setForm({ ...form, priority: v as Priority })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LOW">Low</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                        <SelectItem value="URGENT">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>PIC (Person in Charge)</Label>
                  <Select
                    value={form.picId || undefined}
                    onValueChange={(v) => setForm({ ...form, picId: v ?? "" })}
                  >
                    <SelectTrigger>
                      {form.picId ? (
                        <span className="truncate">
                          {users.find((u) => u.id === form.picId)?.name ?? "Pilih PIC"}
                        </span>
                      ) : (
                        <SelectValue placeholder="Pilih PIC" />
                      )}
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.name} — {u.position?.replace("_", " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleSubmit} disabled={isPending}>
                  {isPending
                    ? "Menyimpan..."
                    : editingId
                      ? "Simpan Perubahan"
                      : "Tambah"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari jobdesk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterCategory} onValueChange={(v) => setFilterCategory(v ?? "")}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua Kategori</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v ?? "")}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua Status</SelectItem>
            <SelectItem value="BACKLOG">Backlog</SelectItem>
            <SelectItem value="IN_PROGRESS">Dikerjakan</SelectItem>
            <SelectItem value="DONE">Selesai</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterPriority} onValueChange={(v) => setFilterPriority(v ?? "")}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Prioritas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua</SelectItem>
            <SelectItem value="URGENT">Urgent</SelectItem>
            <SelectItem value="HIGH">High</SelectItem>
            <SelectItem value="MEDIUM">Medium</SelectItem>
            <SelectItem value="LOW">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">
          Belum ada jobdesk yang cocok dengan filter.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((j) => (
            <Card key={j.id} className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base leading-tight">
                    {j.title}
                  </CardTitle>
                  <div className="flex gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => openEdit(j)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => handleDelete(j.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <Badge variant="outline" className="text-xs">
                    {j.category}
                  </Badge>
                  <Badge className={cn("text-xs", priorityColors[j.priority])}>
                    {j.priority}
                  </Badge>
                  <Select
                      value={j.status}
                      onValueChange={(v) =>
                        handleStatusChange(j.id, v as JobdeskStatus)
                      }
                    >
                      <SelectTrigger className="h-5 w-auto gap-1 border-0 px-2 text-xs">
                        <Badge
                          className={cn(
                            "text-xs pointer-events-none",
                            statusColors[j.status]
                          )}
                        >
                          {statusLabels[j.status]}
                        </Badge>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BACKLOG">Backlog</SelectItem>
                        <SelectItem value="IN_PROGRESS">Dikerjakan</SelectItem>
                        <SelectItem value="DONE">Selesai</SelectItem>
                      </SelectContent>
                    </Select>
                </div>
              </CardHeader>
              <CardContent className="flex-1 pt-0">
                {j.description && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {j.description}
                  </p>
                )}
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  {j.deadline && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(j.deadline), "dd MMM yyyy", {
                        locale: localeId,
                      })}
                    </span>
                  )}
                  {j.pic && (
                    <span className="flex items-center gap-1">
                      <UserIcon className="h-3 w-3" />
                      {j.pic.name}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
