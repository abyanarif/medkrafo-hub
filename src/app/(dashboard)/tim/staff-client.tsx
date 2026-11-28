"use client";

import { useState, useTransition } from "react";
import {
  Search,
  Phone,
  AtSign,
  Plus,
  Pencil,
  UserX,
  Trash2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { toggleUserActive, deleteUser } from "@/actions/staff";
import { StaffFormDialog } from "./staff-form-dialog";
import { toast } from "sonner";
import type { Position, Specialty } from "@prisma/client";

type RoleOption = { name: string; label: string };

type UserWithWorkload = {
  id: string;
  name: string;
  username: string;
  nim: string | null;
  email: string | null;
  role: string;
  position: Position | null;
  division: string | null;
  specialty: Specialty | null;
  contact: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  _count: {
    assignedJobdesks: number;
    assignedDesigns: number;
  };
};

const positionLabels: Record<Position, string> = {
  KADEP: "Kadep",
  WAKADEP: "Wakadep",
  SEKRETARIS: "Sekretaris",
  BENDAHARA: "Bendahara",
  STAFF_AHLI: "Staff Ahli",
  STAFF_MUDA: "Staff Muda",
};

const specialtyLabels: Record<Specialty, string> = {
  DESAIN_GRAFIS: "Desain Grafis",
  VIDEO_EDITOR: "Video Editor",
  FOTOGRAFER: "Fotografer",
  COPYWRITER: "Copywriter",
};

const specialtyColors: Record<Specialty, string> = {
  DESAIN_GRAFIS:
    "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  VIDEO_EDITOR:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  FOTOGRAFER:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  COPYWRITER:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

export function StaffClient({ users, roles }: { users: UserWithWorkload[]; roles: RoleOption[] }) {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("ALL");
  const [filterSpecialty, setFilterSpecialty] = useState("ALL");
  const [showActiveOnly, setShowActiveOnly] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editUser, setEditUser] = useState<UserWithWorkload | null>(null);
  const [pending, startTransition] = useTransition();

  const filtered = users.filter((u) => {
    if (search && !u.name.toLowerCase().includes(search.toLowerCase()))
      return false;
    if (filterRole !== "ALL" && u.role !== filterRole) return false;
    if (filterSpecialty !== "ALL" && u.specialty !== filterSpecialty)
      return false;
    if (showActiveOnly && !u.isActive) return false;
    return true;
  });

  const handleToggleActive = (id: string, name: string) => {
    startTransition(async () => {
      try {
        await toggleUserActive(id);
        toast.success(`Status ${name} diperbarui`);
      } catch {
        toast.error("Gagal mengubah status");
      }
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`Hapus ${name} secara permanen?`)) return;
    startTransition(async () => {
      try {
        await deleteUser(id);
        toast.success(`${name} berhasil dihapus`);
      } catch {
        toast.error("Gagal menghapus anggota");
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">Data Tim Medkrafo</h1>
        {isAdmin && (
          <Button
            size="sm"
            onClick={() => {
              setEditUser(null);
              setFormOpen(true);
            }}
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Tambah Anggota
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari anggota..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={filterRole}
          onValueChange={(v) => setFilterRole(v ?? "")}
        >
          <SelectTrigger className="w-[130px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua Role</SelectItem>
            {roles.map((r) => (
              <SelectItem key={r.name} value={r.name}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filterSpecialty}
          onValueChange={(v) => setFilterSpecialty(v ?? "")}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua Spesialisasi</SelectItem>
            <SelectItem value="DESAIN_GRAFIS">Desain Grafis</SelectItem>
            <SelectItem value="VIDEO_EDITOR">Video Editor</SelectItem>
            <SelectItem value="FOTOGRAFER">Fotografer</SelectItem>
            <SelectItem value="COPYWRITER">Copywriter</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Switch
            id="active-only"
            checked={showActiveOnly}
            onCheckedChange={setShowActiveOnly}
          />
          <Label htmlFor="active-only" className="text-sm">
            Aktif saja
          </Label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">
          Tidak ada anggota yang cocok dengan filter.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((u) => {
            const total = u._count.assignedJobdesks + u._count.assignedDesigns;
            const workloadColor =
              total >= 5
                ? "text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400"
                : total >= 3
                  ? "text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400"
                  : "text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400";
            const initials = u.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <Card key={u.id} className="relative overflow-hidden">
                <div
                  className={cn(
                    "absolute top-3 right-3 h-2.5 w-2.5 rounded-full",
                    u.isActive ? "bg-green-500" : "bg-gray-400"
                  )}
                />
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold truncate">{u.name}</h3>
                      {u.nim && (
                        <p className="text-xs text-muted-foreground">{u.nim}</p>
                      )}
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {u.position && (
                          <Badge variant="outline" className="text-xs">
                            {positionLabels[u.position]}
                          </Badge>
                        )}
                        <Badge variant="secondary" className="text-xs">
                          {u.role}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-sm">
                    {u.specialty && (
                      <Badge
                        className={cn("text-xs", specialtyColors[u.specialty])}
                      >
                        {specialtyLabels[u.specialty]}
                      </Badge>
                    )}
                    {u.division && (
                      <p className="text-muted-foreground text-xs">
                        {u.division}
                      </p>
                    )}
                    <div className="flex flex-col gap-1 text-xs text-muted-foreground pt-1">
                      <span className="flex items-center gap-1.5">
                        <AtSign className="h-3 w-3" />
                        {u.username}
                      </span>
                      {u.contact && (
                        <span className="flex items-center gap-1.5">
                          <Phone className="h-3 w-3" />
                          {u.contact}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t flex items-center justify-between">
                    <Badge className={cn("text-xs", workloadColor)}>
                      {total} tugas aktif
                    </Badge>
                    {isAdmin && (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => {
                            setEditUser(u);
                            setFormOpen(true);
                          }}
                          disabled={pending}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => handleToggleActive(u.id, u.name)}
                          disabled={pending}
                        >
                          <UserX className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(u.id, u.name)}
                          disabled={pending}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <StaffFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editData={editUser}
        roles={roles}
      />
    </div>
  );
}
