import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { faqEntries } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";
import { normalizeQuestion } from "@/lib/format";

const createFaqSchema = z.object({
  question: z.string().trim().min(2, "Укажите вопрос").max(400),
  keywords: z.string().trim().max(500).optional().default(""),
  answer: z.string().trim().min(2, "Укажите ответ").max(2000),
  source: z.enum(["admin", "ai"]).optional().default("admin"),
});

export async function GET() {
  await connection();
  const denied = await requireAdmin();
  if (denied) return denied;

  const db = getDb();
  const rows = await db
    .select()
    .from(faqEntries)
    .orderBy(desc(faqEntries.updatedAt), desc(faqEntries.id));

  return NextResponse.json(
    { items: rows },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const parsed = createFaqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Проверьте поля FAQ" },
      { status: 400 }
    );
  }

  const db = getDb();
  const [created] = await db
    .insert(faqEntries)
    .values({
      question: parsed.data.question,
      normalizedQuestion: normalizeQuestion(parsed.data.question),
      keywords: parsed.data.keywords,
      answer: parsed.data.answer,
      source: parsed.data.source,
    })
    .returning();

  return NextResponse.json({ item: created }, { status: 201 });
}
