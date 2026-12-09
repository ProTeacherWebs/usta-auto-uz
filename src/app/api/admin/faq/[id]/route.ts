import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { faqEntries } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";
import { normalizeQuestion } from "@/lib/format";

const updateFaqSchema = z.object({
  question: z.string().trim().min(2).max(400).optional(),
  keywords: z.string().trim().max(500).optional(),
  answer: z.string().trim().min(2).max(2000).optional(),
  source: z.enum(["admin", "ai"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Некорректный ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const parsed = updateFaqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Проверьте поля FAQ" },
      { status: 400 }
    );
  }

  const updateData: {
    question?: string;
    normalizedQuestion?: string;
    keywords?: string;
    answer?: string;
    source?: string;
    updatedAt: Date;
  } = { updatedAt: new Date() };

  if (parsed.data.question !== undefined) {
    updateData.question = parsed.data.question;
    updateData.normalizedQuestion = normalizeQuestion(parsed.data.question);
  }
  if (parsed.data.keywords !== undefined) {
    updateData.keywords = parsed.data.keywords;
  }
  if (parsed.data.answer !== undefined) {
    updateData.answer = parsed.data.answer;
  }
  if (parsed.data.source !== undefined) {
    updateData.source = parsed.data.source;
  }

  const db = getDb();
  const [updated] = await db
    .update(faqEntries)
    .set(updateData)
    .where(eq(faqEntries.id, numericId))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
  }

  return NextResponse.json({ item: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Некорректный ID" }, { status: 400 });
  }

  const db = getDb();
  const [deleted] = await db
    .delete(faqEntries)
    .where(eq(faqEntries.id, numericId))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
  }

  return NextResponse.json({ deletedId: deleted.id });
}
