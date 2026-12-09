import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getDb } from "@/db";
import { chatMessages } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET() {
  await connection();
  const denied = await requireAdmin();
  if (denied) return denied;

  const db = getDb();
  const rows = await db
    .select()
    .from(chatMessages)
    .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id));

  return NextResponse.json(
    { items: rows },
    { headers: { "Cache-Control": "no-store" } }
  );
}
