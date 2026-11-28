import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const count = await prisma.user.count();
  return NextResponse.json({ ok: true, users: count, ts: Date.now() });
}
