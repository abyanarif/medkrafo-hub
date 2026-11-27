"use server";

import { cookies } from "next/headers";
import { getAdminToken, verifyAdmin } from "@/lib/admin";

export async function loginAdmin(
  username: string,
  password: string
): Promise<{ success: boolean; error?: string }> {
  const envUser = process.env.ADMIN_USERNAME || "admin";
  const envPass = process.env.ADMIN_PASSWORD || "";

  if (username !== envUser || password !== envPass) {
    return { success: false, error: "Username atau password salah" };
  }

  const token = await getAdminToken(username);
  const cookieStore = await cookies();

  cookieStore.set("admin-token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24,
    path: "/",
  });

  cookieStore.set("admin-active", "1", {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24,
    path: "/",
  });

  return { success: true };
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete("admin-token");
  cookieStore.delete("admin-active");
}

export async function checkAdminSession(): Promise<boolean> {
  return verifyAdmin();
}
