"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession, destroySession } from "@/lib/session";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import type { LoginInput, RegisterInput } from "@/lib/validations/auth";
import type { Position, Specialty } from "@prisma/client";

export async function login(
  input: LoginInput
): Promise<{ success: boolean; error?: string }> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Data tidak valid" };

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });

  if (!user) return { success: false, error: "Email atau password salah" };

  const valid = await bcrypt.compare(parsed.data.password, user.password);
  if (!valid) return { success: false, error: "Email atau password salah" };

  if (user.accountStatus === "PENDING") {
    return {
      success: false,
      error: "Akun Anda sedang menunggu persetujuan (ACC) dari Admin.",
    };
  }

  if (user.accountStatus === "REJECTED") {
    return {
      success: false,
      error: "Pendaftaran akun Anda ditolak. Hubungi Admin/BPH.",
    };
  }

  if (!user.isActive) {
    return {
      success: false,
      error: "Akun Anda dinonaktifkan. Hubungi Admin.",
    };
  }

  await createSession({
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  return { success: true };
}

export async function register(
  input: RegisterInput
): Promise<{ success: boolean; error?: string }> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Data tidak valid" };

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  if (existing) return { success: false, error: "Email sudah terdaftar" };

  const hashed = await bcrypt.hash(parsed.data.password, 10);

  await prisma.user.create({
    data: {
      name: parsed.data.name,
      nim: parsed.data.nim || null,
      email: parsed.data.email,
      password: hashed,
      role: "STAFF",
      accountStatus: "PENDING",
      position: (parsed.data.position as Position) || null,
      specialty: (parsed.data.specialty as Specialty) || null,
      contact: parsed.data.contact || null,
      division: "Media & Kreatif",
    },
  });

  return { success: true };
}

export async function requestPasswordReset(
  email: string
): Promise<{ success: boolean; error?: string }> {
  if (!email) return { success: false, error: "Email harus diisi" };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { success: false, error: "Email tidak ditemukan" };

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetRequested: true,
      resetRequestedAt: new Date(),
    },
  });

  return { success: true };
}

export async function logout() {
  await destroySession();
}
