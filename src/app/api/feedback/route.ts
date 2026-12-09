import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, hasDatabaseUrl } from "@/db";
import { feedbackRequests } from "@/db/schema";
import { normalizeUzPhone } from "@/lib/format";
import { sendFeedbackToTelegram } from "@/lib/telegram";

const feedbackBodySchema = z.object({
  name: z.string().trim().min(2, "Укажите имя (минимум 2 символа)").max(100),
  phone: z.string().trim().min(9, "Укажите номер телефона в формате +998"),
  carModel: z.string().trim().max(120).optional().default(""),
  serviceName: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().max(1000).optional().default(""),
  source: z.enum(["web", "telegram"]).optional().default("web"),
  telegramUserId: z.string().trim().max(64).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Некорректный формат JSON" },
      { status: 400 }
    );
  }

  const parsed = feedbackBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Проверьте поля формы" },
      { status: 400 }
    );
  }

  const normalizedPhone = normalizeUzPhone(parsed.data.phone);
  if (!normalizedPhone) {
    return NextResponse.json(
      {
        error:
          "Введите корректный номер Узбекистана в формате +998 XX XXX XX XX",
      },
      { status: 400 }
    );
  }

  if (!hasDatabaseUrl()) {
    return NextResponse.json(
      { error: "База данных не настроена" },
      { status: 503 }
    );
  }

  try {
    const db = getDb();
    const [created] = await db
      .insert(feedbackRequests)
      .values({
        name: parsed.data.name,
        phone: normalizedPhone,
        carModel: parsed.data.carModel,
        serviceName: parsed.data.serviceName,
        message: parsed.data.message,
        source: parsed.data.source,
        telegramUserId: parsed.data.telegramUserId ?? null,
        status: "new",
        telegramSent: false,
      })
      .returning();

    const tgResult = await sendFeedbackToTelegram({
      id: created.id,
      name: created.name,
      phone: created.phone,
      carModel: created.carModel,
      serviceName: created.serviceName,
      message: created.message,
      source: created.source,
    });

    if (tgResult.sent) {
      await db
        .update(feedbackRequests)
        .set({ telegramSent: true })
        .where(eq(feedbackRequests.id, created.id));
    }

    return NextResponse.json(
      {
        id: created.id,
        status: created.status,
        phone: created.phone,
        telegramSent: tgResult.sent,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create feedback request:", error);
    return NextResponse.json(
      { error: "Не удалось сохранить заявку в базе данных" },
      { status: 500 }
    );
  }
}
