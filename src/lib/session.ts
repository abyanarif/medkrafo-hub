import { cookies } from "next/headers";
import type { Role } from "@prisma/client";

const SESSION_COOKIE = "medkrafo-session";
const SECRET = process.env.SESSION_SECRET || "medkrafo-session-hmac-secret-2024";

export type SessionPayload = {
  userId: string;
  name: string;
  username: string;
  role: Role;
};

async function signWeb(payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function verifyWeb(payload: string, signature: string): Promise<boolean> {
  const expected = await signWeb(payload);
  return expected === signature;
}

function b64urlEncode(str: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str).toString("base64url");
  }
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(str: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str, "base64url").toString();
  }
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  return atob(padded);
}

async function encode(data: SessionPayload): Promise<string> {
  const json = JSON.stringify(data);
  const b64 = b64urlEncode(json);
  const sig = await signWeb(b64);
  return `${b64}.${sig}`;
}

async function decode(token: string): Promise<SessionPayload | null> {
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  if (!(await verifyWeb(b64, sig))) return null;
  try {
    return JSON.parse(b64urlDecode(b64));
  } catch {
    return null;
  }
}

export async function createSession(data: SessionPayload) {
  const token = await encode(data);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return decode(token);
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSessionFromCookieHeader(cookieHeader: string): Promise<SessionPayload | null> {
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  if (!match) return null;
  const token = match.split("=").slice(1).join("=");
  return decode(token);
}
