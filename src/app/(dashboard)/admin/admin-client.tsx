"use client";

import { useState, useTransition } from "react";
import {
  UserCheck,
  UserX,
  KeyRound,
  Users,
  ShieldCheck,
  Clock,
  Copy,
  Plus,
  Trash2,
  Pencil,
  Tag,
  Shield,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  approveUser,
  rejectUser,
  resetUserPassword,
  adminCreateUser,
  adminUpdateUser,
  adminDeleteUser,
} from "@/actions/admin";
import { createRole, updateRole, deleteRole } from "@/actions/roles";
import { getRoleBadgeClass, ROLE_COLOR_OPTIONS } from "@/lib/role-colors";
import { toast } from "sonner";
import type { AccountStatus, Position, Specialty } from "@prisma/client";

type UserRow = {
  id: string;
  name: string;
  username: string;
  nim: string | null;
  email: string | null;
  role: string;
  accountStatus: AccountStatus;
  position: Position | null;
  specialty: Specialty | null;
  contact: string | null;
  isActive: boolean;
  resetRequested: boolean;
  resetRequestedAt: string | null;
  createdAt: string;
};

type RoleRow = {
  id: string;
  name: string;
  label: string;
  color: string;
  isCore: boolean;
  isInternal: boolean;
  order: number;
};

type Stats = {
  pending: number;
  resetRequests: number;
  totalUsers: number;
  activeUsers: number;
};

function generatePassword() {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";
  let pwd = "";
  for (let i = 0; i < 8; i++) pwd += chars[Math.floor(Math.random() * chars.length)];
  return pwd;
}

export function AdminClient({
  pendingUsers,
  resetRequests,
  allUsers,
  stats,
  roles,
}: {
  pendingUsers: UserRow[];
  resetRequests: UserRow[];
  allUsers: UserRow[];
  stats: Stats;
  roles: RoleRow[];
}) {
  const [pending, startTransition] = useTransition();
  const [approveRoles, setApproveRoles] = useState<Record<string, string>>({});
  const [resetPasswords, setResetPasswords] = useState<Record<string, string>>({});
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editUser, setEditUser] = useState<UserRow | null>(null);
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [editRole, setEditRole] = useState<RoleRow | null>(null);

  const internalRoles = roles.filter((r) => r.isInternal);

  const handleApprove = (userId: string) => {
    const role = approveRoles[userId] || "STAFF";
    startTransition(async () => {
      await approveUser(userId, role);
      toast.success("Akun berhasil di-ACC");
    });
  };

  const handleReject = (userId: string) => {
    startTransition(async () => {
      await rejectUser(userId);
      toast.success("Akun ditolak");
    });
  };

  const handleResetPassword = (userId: string) => {
    const pwd = resetPasswords[userId];
    if (!pwd || pwd.length < 6) {
      toast.error("Password minimal 6 karakter");
      return;
    }
    startTransition(async () => {
      await resetUserPassword(userId, pwd);
      toast.success("Password berhasil direset");
    });
  };

  const handleAutoGenerate = (userId: string) => {
    const pwd = generatePassword();
    setResetPasswords((prev) => ({ ...prev, [userId]: pwd }));
  };

  const handleDelete = (userId: string, name: string) => {
    if (!confirm(`Hapus akun ${name} secara permanen?`)) return;
    startTransition(async () => {
      await adminDeleteUser(userId);
      toast.success(`${name} berhasil dihapus`);
    });
  };

  const handleAddSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        await adminCreateUser({
          name: fd.get("name") as string,
          username: fd.get("username") as string,
          password: fd.get("password") as string,
          role: (fd.get("role") as string) || "STAFF",
          nim: (fd.get("nim") as string) || undefined,
          email: (fd.get("email") as string) || undefined,
          position: (fd.get("position") as string) || undefined,
          specialty: (fd.get("specialty") as string) || undefined,
          contact: (fd.get("contact") as string) || undefined,
        });
        setAddDialogOpen(false);
        toast.success("Anggota baru berhasil ditambahkan");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Gagal menambahkan");
      }
    });
  };

  const handleEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editUser) return;
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        await adminUpdateUser(editUser.id, {
          name: fd.get("name") as string,
          email: fd.get("email") as string,
          role: fd.get("role") as string,
          position: (fd.get("position") as string) || undefined,
          specialty: (fd.get("specialty") as string) || undefined,
          contact: (fd.get("contact") as string) || undefined,
          isActive: fd.get("isActive") === "on",
        });
        setEditUser(null);
        toast.success("Data anggota diperbarui");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Gagal memperbarui");
      }
    });
  };

  const handleRoleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        if (editRole) {
          await updateRole(editRole.id, {
            label: fd.get("label") as string,
            color: fd.get("color") as string,
            isInternal: fd.get("isInternal") === "on",
          });
          toast.success("Role diperbarui");
        } else {
          await createRole({
            name: fd.get("name") as string,
            label: fd.get("label") as string,
            color: fd.get("color") as string,
            isInternal: fd.get("isInternal") === "on",
          });
          toast.success("Role baru ditambahkan");
        }
        setRoleDialogOpen(false);
        setEditRole(null);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Gagal menyimpan role");
      }
    });
  };

  const handleDeleteRole = (role: RoleRow) => {
    if (role.isCore) {
      toast.error("Role inti tidak dapat dihapus");
      return;
    }
    const usersWithRole = allUsers.filter((u) => u.role === role.name).length;
    if (usersWithRole > 0) {
      toast.error(
        `Tidak dapat menghapus: ${usersWithRole} user masih menggunakan role "${role.label}"`
      );
      return;
    }
    if (!confirm(`Hapus role "${role.label}" secara permanen?`)) return;
    startTransition(async () => {
      try {
        await deleteRole(role.id);
        toast.success(`Role "${role.label}" berhasil dihapus`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Gagal menghapus role");
      }
    });
  };

  const statusColor = (s: AccountStatus) =>
    s === "APPROVED"
      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
      : s === "PENDING"
        ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";

  const getRoleLabel = (name: string) =>
    roles.find((r) => r.name === name)?.label || name;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Panel Admin</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Menunggu ACC
            </CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Reset Password
            </CardTitle>
            <KeyRound className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.resetRequests}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Anggota
            </CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Anggota Aktif
            </CardTitle>
            <ShieldCheck className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeUsers}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">
            ACC Pendaftaran {stats.pending > 0 && `(${stats.pending})`}
          </TabsTrigger>
          <TabsTrigger value="reset">
            Reset Password{" "}
            {stats.resetRequests > 0 && `(${stats.resetRequests})`}
          </TabsTrigger>
          <TabsTrigger value="members">Semua Anggota</TabsTrigger>
          <TabsTrigger value="roles">Kelola Role</TabsTrigger>
        </TabsList>

        {/* ── ACC Pendaftaran ───────────────────────────── */}
        <TabsContent value="pending" className="space-y-4">
          {pendingUsers.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Tidak ada pendaftaran yang menunggu ACC.
            </p>
          ) : (
            pendingUsers.map((u) => (
              <Card key={u.id}>
                <CardContent className="pt-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium">{u.name}</p>
                      <p className="text-sm text-muted-foreground">
                        @{u.username} {u.nim && `· ${u.nim}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {u.contact && `WA: ${u.contact} · `}
                        {u.position?.replace("_", " ")}
                        {u.specialty && ` · ${u.specialty.replace("_", " ")}`}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Daftar:{" "}
                        {new Date(u.createdAt).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select
                        value={approveRoles[u.id] || "STAFF"}
                        onValueChange={(v) =>
                          setApproveRoles((prev) => ({
                            ...prev,
                            [u.id]: v ?? "STAFF",
                          }))
                        }
                      >
                        <SelectTrigger className="w-[130px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {roles.map((r) => (
                            <SelectItem key={r.name} value={r.name}>
                              {r.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        size="sm"
                        onClick={() => handleApprove(u.id)}
                        disabled={pending}
                      >
                        <UserCheck className="mr-1.5 h-4 w-4" />
                        ACC
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleReject(u.id)}
                        disabled={pending}
                      >
                        <UserX className="mr-1.5 h-4 w-4" />
                        Tolak
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* ── Reset Password ────────────────────────────── */}
        <TabsContent value="reset" className="space-y-4">
          {resetRequests.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Tidak ada permintaan reset password.
            </p>
          ) : (
            resetRequests.map((u) => (
              <Card key={u.id}>
                <CardContent className="pt-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium">{u.name}</p>
                      <p className="text-sm text-muted-foreground">
                        @{u.username} · {getRoleLabel(u.role)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Diminta:{" "}
                        {u.resetRequestedAt
                          ? new Date(u.resetRequestedAt).toLocaleString("id-ID")
                          : "-"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        placeholder="Password baru"
                        value={resetPasswords[u.id] || ""}
                        onChange={(e) =>
                          setResetPasswords((prev) => ({
                            ...prev,
                            [u.id]: e.target.value,
                          }))
                        }
                        className="w-[160px]"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleAutoGenerate(u.id)}
                      >
                        Auto
                      </Button>
                      {resetPasswords[u.id] && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          onClick={() => {
                            navigator.clipboard.writeText(
                              resetPasswords[u.id]
                            );
                            toast.info("Password disalin ke clipboard");
                          }}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        onClick={() => handleResetPassword(u.id)}
                        disabled={pending || !resetPasswords[u.id]}
                      >
                        <KeyRound className="mr-1.5 h-4 w-4" />
                        Set Password
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* ── Semua Anggota ─────────────────────────────── */}
        <TabsContent value="members" className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setAddDialogOpen(true)}>
              <Plus className="mr-1.5 h-4 w-4" />
              Tambah Anggota
            </Button>
          </div>
          <div className="rounded-md border overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-3 font-medium">Nama</th>
                  <th className="text-left p-3 font-medium">Username</th>
                  <th className="text-left p-3 font-medium">Role</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium">Aktif</th>
                  <th className="text-right p-3 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {allUsers.map((u) => {
                  const roleData = roles.find((r) => r.name === u.role);
                  return (
                    <tr key={u.id} className="border-t">
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{u.name}</p>
                          {u.nim && (
                            <p className="text-xs text-muted-foreground">
                              {u.nim}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground">
                        @{u.username}
                      </td>
                      <td className="p-3">
                        <Badge
                          className={getRoleBadgeClass(roleData?.color)}
                        >
                          {roleData?.label || u.role}
                        </Badge>
                      </td>
                      <td className="p-3">
                        <Badge className={statusColor(u.accountStatus)}>
                          {u.accountStatus}
                        </Badge>
                      </td>
                      <td className="p-3">
                        {u.isActive ? (
                          <span className="inline-block h-2.5 w-2.5 rounded-full bg-green-500" />
                        ) : (
                          <span className="inline-block h-2.5 w-2.5 rounded-full bg-gray-400" />
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => setEditUser(u)}
                            disabled={pending}
                          >
                            <Pencil className="h-3 w-3" />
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
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* ── Kelola Role ───────────────────────────────── */}
        <TabsContent value="roles" className="space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={() => {
                setEditRole(null);
                setRoleDialogOpen(true);
              }}
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Tambah Role
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {roles.map((r) => {
              const userCount = allUsers.filter(
                (u) => u.role === r.name
              ).length;
              return (
                <Card key={r.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Badge className={getRoleBadgeClass(r.color)}>
                            {r.label}
                          </Badge>
                          {r.isCore && (
                            <Shield className="h-3.5 w-3.5 text-amber-500" />
                          )}
                        </div>
                        <p className="text-xs font-mono text-muted-foreground">
                          {r.name}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {userCount} user
                          </span>
                          <span>
                            {r.isInternal ? (
                              <Badge
                                variant="outline"
                                className="text-[10px] px-1.5 py-0"
                              >
                                Internal
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="text-[10px] px-1.5 py-0"
                              >
                                Eksternal
                              </Badge>
                            )}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => {
                            setEditRole(r);
                            setRoleDialogOpen(true);
                          }}
                          disabled={pending}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        {!r.isCore && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => handleDeleteRole(r)}
                            disabled={pending}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* ── Add User Dialog ─────────────────────────────── */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Tambah Anggota Baru</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="add-name">Nama Lengkap *</Label>
                <Input id="add-name" name="name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-nim">NIM / ID</Label>
                <Input id="add-nim" name="nim" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-username">Username *</Label>
              <Input
                id="add-username"
                name="username"
                required
                minLength={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="add-password">Password *</Label>
                <Input
                  id="add-password"
                  name="password"
                  required
                  minLength={6}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-email">Email</Label>
                <Input id="add-email" name="email" type="email" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Role</Label>
                <select
                  name="role"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  defaultValue="STAFF"
                >
                  {roles.map((r) => (
                    <option key={r.name} value={r.name}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Jabatan</Label>
                <select
                  name="position"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  defaultValue=""
                >
                  <option value="">-</option>
                  <option value="KADEP">Kadep</option>
                  <option value="WAKADEP">Wakadep</option>
                  <option value="SEKRETARIS">Sekretaris</option>
                  <option value="BENDAHARA">Bendahara</option>
                  <option value="STAFF_AHLI">Staff Ahli</option>
                  <option value="STAFF_MUDA">Staff Muda</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Spesialisasi</Label>
                <select
                  name="specialty"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  defaultValue=""
                >
                  <option value="">-</option>
                  <option value="DESAIN_GRAFIS">Desain Grafis</option>
                  <option value="VIDEO_EDITOR">Video Editor</option>
                  <option value="FOTOGRAFER">Fotografer</option>
                  <option value="COPYWRITER">Copywriter</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-contact">Kontak</Label>
                <Input id="add-contact" name="contact" />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddDialogOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Menyimpan..." : "Tambah"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Edit User Dialog ────────────────────────────── */}
      <Dialog open={!!editUser} onOpenChange={(o) => !o && setEditUser(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Anggota</DialogTitle>
          </DialogHeader>
          {editUser && (
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nama</Label>
                <Input
                  id="edit-name"
                  name="name"
                  defaultValue={editUser.name}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  name="email"
                  type="email"
                  defaultValue={editUser.email || ""}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Role</Label>
                  <select
                    name="role"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                    defaultValue={editUser.role}
                  >
                    {roles.map((r) => (
                      <option key={r.name} value={r.name}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Jabatan</Label>
                  <select
                    name="position"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                    defaultValue={editUser.position || ""}
                  >
                    <option value="">-</option>
                    <option value="KADEP">Kadep</option>
                    <option value="WAKADEP">Wakadep</option>
                    <option value="SEKRETARIS">Sekretaris</option>
                    <option value="BENDAHARA">Bendahara</option>
                    <option value="STAFF_AHLI">Staff Ahli</option>
                    <option value="STAFF_MUDA">Staff Muda</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Spesialisasi</Label>
                  <select
                    name="specialty"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                    defaultValue={editUser.specialty || ""}
                  >
                    <option value="">-</option>
                    <option value="DESAIN_GRAFIS">Desain Grafis</option>
                    <option value="VIDEO_EDITOR">Video Editor</option>
                    <option value="FOTOGRAFER">Fotografer</option>
                    <option value="COPYWRITER">Copywriter</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-contact">Kontak</Label>
                  <Input
                    id="edit-contact"
                    name="contact"
                    defaultValue={editUser.contact || ""}
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  id="edit-active"
                  name="isActive"
                  defaultChecked={editUser.isActive}
                />
                <Label htmlFor="edit-active">Status Aktif</Label>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditUser(null)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={pending}>
                  {pending ? "Menyimpan..." : "Simpan"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Add/Edit Role Dialog ────────────────────────── */}
      <Dialog
        open={roleDialogOpen}
        onOpenChange={(o) => {
          if (!o) {
            setRoleDialogOpen(false);
            setEditRole(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editRole ? "Edit Role" : "Tambah Role Baru"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRoleSubmit} className="space-y-4">
            {!editRole && (
              <div className="space-y-2">
                <Label htmlFor="role-name">
                  Nama Role (akan di-uppercase otomatis)
                </Label>
                <Input
                  id="role-name"
                  name="name"
                  required
                  minLength={2}
                  placeholder="KOORDINATOR"
                  className="font-mono uppercase"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="role-label">Label Tampilan</Label>
              <Input
                id="role-label"
                name="label"
                required
                defaultValue={editRole?.label || ""}
                placeholder="Koordinator"
              />
            </div>
            <div className="space-y-2">
              <Label>Warna Badge</Label>
              <div className="grid grid-cols-5 gap-2">
                {ROLE_COLOR_OPTIONS.map((c) => (
                  <label key={c.value} className="cursor-pointer">
                    <input
                      type="radio"
                      name="color"
                      value={c.value}
                      defaultChecked={
                        editRole ? editRole.color === c.value : c.value === "gray"
                      }
                      className="sr-only peer"
                    />
                    <div
                      className={`flex items-center justify-center rounded-md border-2 p-2 text-xs peer-checked:border-primary peer-checked:ring-1 peer-checked:ring-primary ${getRoleBadgeClass(c.value)}`}
                    >
                      {c.label}
                    </div>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                id="role-internal"
                name="isInternal"
                defaultChecked={editRole?.isInternal ?? true}
              />
              <Label htmlFor="role-internal">
                Internal (tampil di daftar tim & assignment)
              </Label>
            </div>
            {editRole?.isCore && (
              <p className="text-xs text-amber-600 flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5" />
                Role inti — nama tidak dapat diubah atau dihapus
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setRoleDialogOpen(false);
                  setEditRole(null);
                }}
              >
                Batal
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Menyimpan..." : editRole ? "Simpan" : "Tambah"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
