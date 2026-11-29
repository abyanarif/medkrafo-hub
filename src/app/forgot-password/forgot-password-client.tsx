"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Palette, CheckCircle2, MessageCircle } from "lucide-react";
import { requestPasswordReset } from "@/actions/auth";
import { toast } from "sonner";

export function ForgotPasswordClient({
  adminWhatsapp,
}: {
  adminWhatsapp: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      const result = await requestPasswordReset(username);
      if (result.success) {
        setSubmitted(true);
        toast.success("Permintaan reset password terkirim");
      } else {
        setError(result.error || "Gagal mengirim permintaan");
      }
    });
  };

  const whatsappUrl = adminWhatsapp
    ? `https://wa.me/${adminWhatsapp}?text=${encodeURIComponent("Halo Admin, saya sudah mengirim permintaan reset password di Medkrafo Hub. Mohon bantuannya.")}`
    : null;

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6 space-y-4">
            <CheckCircle2 className="h-16 w-16 text-amber-500 mx-auto" />
            <h2 className="text-xl font-bold">Permintaan Terkirim!</h2>
            <p className="text-muted-foreground">
              Permintaan reset password Anda telah dikirim ke antrean Admin.
              Admin akan mengatur password baru untuk Anda.
            </p>
            <p className="text-sm text-muted-foreground">
              Hubungi Admin/BPH via WhatsApp untuk mempercepat proses:
            </p>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Hubungi via WhatsApp
                </Button>
              </a>
            ) : (
              <p className="text-xs text-muted-foreground italic">
                Kontak WhatsApp Admin belum dikonfigurasi. Hubungi Admin secara langsung.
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
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <Palette className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-xl">Lupa Password</CardTitle>
          <p className="text-sm text-muted-foreground">
            Kirim permintaan reset password ke Admin
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fp-username">Username</Label>
              <Input
                id="fp-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username terdaftar"
                required
              />
            </div>
            {error && (
              <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Mengirim..." : "Kirim Permintaan Reset"}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            <Link href="/login" className="text-primary hover:underline">
              Kembali ke Login
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
