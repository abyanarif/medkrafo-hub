"use server";

import { cookies } from "next/headers";
import { createHmac } from "crypto";

const COOKIE_NAME = "admin-token";
const SECRET = "medkrafo-admin-hmac-secret";

function generateToken(username: string): string {
  return createHmac("sha256", SECRET).update(username).digest("hex");
}

export async function verifyAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const expected = generateToken(process.env.ADMIN_USERNAME || "admin");
  return token === expected;
}

export async function getAdminToken(username: string): Promise<string> {
  return generateToken(username);
}
