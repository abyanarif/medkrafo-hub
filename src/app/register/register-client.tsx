"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Palette, CheckCircle2, MessageCircle } from "lucide-react";
import { register } from "@/actions/auth";
import { toast } from "sonner";

export function RegisterClient({
  adminWhatsapp,
}: {
  adminWhatsapp: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [nim, setNim] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [position, setPosition] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [contact, setContact] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      const result = await register({
        name,
        username,
        nim: nim || undefined,
        email: email || undefined,
        password,
        position: position || undefined,
        specialty: specialty || undefined,
        contact: contact || undefined,
      });
      if (result.success) {
        setSubmitted(true);
        toast.success("Pendaftaran berhasil!");
      } else {
        setError(result.error || "Pendaftaran gagal");
      }
    });
  };

  const whatsappUrl = adminWhatsapp
    ? `https://wa.me/${adminWhatsapp}?text=${encodeURIComponent("Halo Admin, saya baru mendaftar di Medkrafo Hub. Mohon persetujuan akunnya.")}`
    : null;

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6 space-y-4">
            <CheckCircle2 className="h-16 w-16 text-amber-500 mx-auto" />
            <h2 className="text-xl font-bold">Pendaftaran Terkirim!</h2>
            <p className="text-muted-foreground">
              Akun Anda sedang menunggu persetujuan (ACC) dari Admin. Anda akan
              bisa login setelah akun disetujui.
            </p>
            {whatsappUrl ? (
              <>
                <p className="text-sm text-muted-foreground">
                  Hubungi Admin via WhatsApp untuk mempercepat proses:
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Konfirmasi via WhatsApp
                  </Button>
                </a>
              </>
            ) : (
              <p className="text-xs text-muted-foreground italic">
                Hubungi Admin secara langsung untuk mempercepat persetujuan.
              </p>
            )}
            <div>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Kembali ke Login
                </Button>
              </Link>
            </div>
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
          <CardTitle className="text-xl">Daftar Akun Medkrafo Hub</CardTitle>
          <p className="text-sm text-muted-foreground">
            Registrasi anggota baru
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reg-name">Nama Lengkap *</Label>
              <Input
                id="reg-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama lengkap"
                required
                minLength={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reg-username">Username *</Label>
                <Input
                  id="reg-username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/\s/g, ""))}
                  placeholder="username"
                  required
                  minLength={3}
                  pattern="^[a-zA-Z0-9._-]+$"
                  title="Hanya boleh huruf, angka, titik, dash, underscore"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-nim">NIM / ID</Label>
                <Input
                  id="reg-nim"
                  value={nim}
                  onChange={(e) => setNim(e.target.value)}
                  placeholder="NIM atau ID"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reg-email">Email (opsional)</Label>
                <Input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@contoh.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-password">Password *</Label>
                <Input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 karakter"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Jabatan / Posisi</Label>
                <Select value={position} onValueChange={(v) => setPosition(v ?? "")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jabatan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="STAFF_AHLI">Staff Ahli</SelectItem>
                    <SelectItem value="STAFF_MUDA">Staff Muda</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Spesialisasi</Label>
                <Select value={specialty} onValueChange={(v) => setSpecialty(v ?? "")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DESAIN_GRAFIS">Desain Grafis</SelectItem>
                    <SelectItem value="VIDEO_EDITOR">Video Editor</SelectItem>
                    <SelectItem value="FOTOGRAFER">Fotografer</SelectItem>
                    <SelectItem value="COPYWRITER">Copywriter</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-contact">Kontak WhatsApp</Label>
              <Input
                id="reg-contact"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="08xxxxxxxxxx"
              />
            </div>

            {error && (
              <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Mendaftar..." : "Daftar"}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Sudah punya akun?{" "}
            <Link href="/login" className="text-primary hover:underline">
              Login
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
