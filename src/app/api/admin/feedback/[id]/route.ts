import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { feedbackRequests } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";

const updateFeedbackSchema = z.object({
  status: z.enum(["new", "in_progress", "done"]).optional(),
  message: z.string().trim().max(1000).optional(),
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

  const parsed = updateFeedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Проверьте поля заявки" },
      { status: 400 }
    );
  }

  const db = getDb();
  const [updated] = await db
    .update(feedbackRequests)
    .set(parsed.data)
    .where(eq(feedbackRequests.id, numericId))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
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
    .delete(feedbackRequests)
    .where(eq(feedbackRequests.id, numericId))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
  }

  return NextResponse.json({ deletedId: deleted.id });
}
