import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getDb } from "@/db";
import { feedbackRequests } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET() {
  await connection();
  const denied = await requireAdmin();
  if (denied) return denied;

  const db = getDb();
  const rows = await db
    .select()
    .from(feedbackRequests)
    .orderBy(desc(feedbackRequests.createdAt), desc(feedbackRequests.id));

  return NextResponse.json(
    { items: rows },
    { headers: { "Cache-Control": "no-store" } }
  );
}
