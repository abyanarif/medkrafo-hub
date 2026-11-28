"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { Switch } from "@/components/ui/switch";
import { createUser, updateUser } from "@/actions/staff";
import { toast } from "sonner";
import type { Position, Specialty } from "@prisma/client";

type RoleOption = { name: string; label: string };

type UserData = {
  id: string;
  name: string;
  username: string;
  nim: string | null;
  email: string | null;
  role: string;
  position: Position | null;
  specialty: Specialty | null;
  contact: string | null;
  isActive: boolean;
};

export function StaffFormDialog({
  open,
  onOpenChange,
  editData,
  roles,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editData?: UserData | null;
  roles: RoleOption[];
}) {
  const [pending, startTransition] = useTransition();
  const [role, setRole] = useState<string>(editData?.role || "STAFF");
  const [position, setPosition] = useState(editData?.position || "");
  const [specialty, setSpecialty] = useState(editData?.specialty || "");
  const [isActive, setIsActive] = useState(editData?.isActive ?? true);

  const handleOpen = (v: boolean) => {
    if (v && editData) {
      setRole(editData.role);
      setPosition(editData.position || "");
      setSpecialty(editData.specialty || "");
      setIsActive(editData.isActive);
    } else if (v) {
      setRole("STAFF");
      setPosition("");
      setSpecialty("");
      setIsActive(true);
    }
    onOpenChange(v);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("role", role);
    if (position) formData.set("position", position);
    if (specialty) formData.set("specialty", specialty);
    formData.set("isActive", String(isActive));

    startTransition(async () => {
      try {
        if (editData) {
          await updateUser(editData.id, formData);
          toast.success("Anggota berhasil diperbarui");
        } else {
          await createUser(formData);
          toast.success("Anggota baru berhasil ditambahkan");
        }
        onOpenChange(false);
      } catch {
        toast.error("Gagal menyimpan data anggota");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editData ? "Edit Anggota" : "Tambah Anggota Baru"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="staff-name">Nama Lengkap</Label>
              <Input
                id="staff-name"
                name="name"
                required
                defaultValue={editData?.name}
                placeholder="Nama lengkap"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="staff-nim">NIM / ID</Label>
              <Input
                id="staff-nim"
                name="nim"
                defaultValue={editData?.nim || ""}
                placeholder="NIM atau ID anggota"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="staff-username">Username</Label>
              <Input
                id="staff-username"
                name="username"
                required
                defaultValue={editData?.username}
                placeholder="username"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="staff-email">Email</Label>
              <Input
                id="staff-email"
                name="email"
                type="email"
                defaultValue={editData?.email || ""}
                placeholder="email@contoh.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={role} onValueChange={(v) => setRole(v ?? "STAFF")}>
                <SelectTrigger>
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
            </div>
            <div className="space-y-2">
              <Label>Jabatan</Label>
              <Select value={position} onValueChange={(v) => setPosition(v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jabatan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="KADEP">Kadep</SelectItem>
                  <SelectItem value="WAKADEP">Wakadep</SelectItem>
                  <SelectItem value="SEKRETARIS">Sekretaris</SelectItem>
                  <SelectItem value="BENDAHARA">Bendahara</SelectItem>
                  <SelectItem value="STAFF_AHLI">Staff Ahli</SelectItem>
                  <SelectItem value="STAFF_MUDA">Staff Muda</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Spesialisasi</Label>
            <Select value={specialty} onValueChange={(v) => setSpecialty(v ?? "")}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih spesialisasi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DESAIN_GRAFIS">Desain Grafis</SelectItem>
                <SelectItem value="VIDEO_EDITOR">Video Editor</SelectItem>
                <SelectItem value="FOTOGRAFER">Fotografer</SelectItem>
                <SelectItem value="COPYWRITER">Copywriter</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="staff-contact">Kontak (WhatsApp/Instagram)</Label>
            <Input
              id="staff-contact"
              name="contact"
              defaultValue={editData?.contact || ""}
              placeholder="08xxxxxxxxxx atau @username"
            />
          </div>

          <div className="flex items-center gap-3">
            <Switch
              id="staff-active"
              checked={isActive}
              onCheckedChange={setIsActive}
            />
            <Label htmlFor="staff-active">Status Aktif</Label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Menyimpan..." : editData ? "Simpan" : "Tambah"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
