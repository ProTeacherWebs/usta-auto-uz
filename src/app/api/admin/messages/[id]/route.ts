import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { chatMessages } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";

const updateMessageSchema = z.object({
  userMessage: z.string().trim().min(1, "Сообщение не может быть пустым").max(1000).optional(),
  assistantReply: z.string().trim().min(1, "Ответ не может быть пустым").max(2000).optional(),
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

  const parsed = updateMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Проверьте поля сообщения" },
      { status: 400 }
    );
  }

  if (
    parsed.data.userMessage === undefined &&
    parsed.data.assistantReply === undefined
  ) {
    return NextResponse.json(
      { error: "Нет полей для обновления" },
      { status: 400 }
    );
  }

  const db = getDb();
  const [updated] = await db
    .update(chatMessages)
    .set({
      ...parsed.data,
      updatedAt: new Date(),
    })
    .where(eq(chatMessages.id, numericId))
    .returning();

  if (!updated) {
    return NextResponse.json(
      { error: "Сообщение не найдено" },
      { status: 404 }
    );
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
    .delete(chatMessages)
    .where(eq(chatMessages.id, numericId))
    .returning();

  if (!deleted) {
    return NextResponse.json(
      { error: "Сообщение не найдено" },
      { status: 404 }
    );
  }

  return NextResponse.json({ deletedId: deleted.id });
}
