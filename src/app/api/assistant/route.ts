import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, hasDatabaseUrl } from "@/db";
import { chatMessages, faqEntries } from "@/db/schema";
import { askLlmProvider, findMatchingFaq } from "@/lib/ai-assistant";
import { getPublicContent } from "@/lib/content-service";
import { normalizeQuestion } from "@/lib/format";

const assistantBodySchema = z.object({
  message: z
    .string()
    .trim()
    .min(2, "Напишите вопрос (минимум 2 символа)")
    .max(1000, "Вопрос слишком длинный"),
  sessionId: z.string().trim().min(1).max(120).optional().default("anonymous"),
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

  const parsed = assistantBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Проверьте текст вопроса" },
      { status: 400 }
    );
  }

  if (!hasDatabaseUrl()) {
    return NextResponse.json(
      { error: "База данных не настроена" },
      { status: 503 }
    );
  }

  const { message, sessionId } = parsed.data;
  const db = getDb();

  try {
    // 1. Сначала ищем готовый ответ в базе знаний (приоритет админки и сохранённых ответов)
    const matched = await findMatchingFaq(message);
    if (matched) {
      const [saved] = await db
        .insert(chatMessages)
        .values({
          sessionId,
          userMessage: message,
          assistantReply: matched.answer,
          replySource: "db",
          faqEntryId: matched.id,
        })
        .returning();

      return NextResponse.json({
        reply: matched.answer,
        source: "db" as const,
        faqEntryId: matched.id,
        messageId: saved.id,
      });
    }

    // 2. Если ответа нет в БД — обращаемся к Gemini 3.1 Flash Lite / Groq
    const content = await getPublicContent();
    const ai = await askLlmProvider(message, content);

    if (ai.reply) {
      const [createdFaq] = await db
        .insert(faqEntries)
        .values({
          question: message,
          normalizedQuestion: normalizeQuestion(message),
          answer: ai.reply,
          source: "ai",
        })
        .returning();

      const [saved] = await db
        .insert(chatMessages)
        .values({
          sessionId,
          userMessage: message,
          assistantReply: ai.reply,
          replySource: "ai",
          faqEntryId: createdFaq.id,
        })
        .returning();

      return NextResponse.json({
        reply: ai.reply,
        source: "ai" as const,
        provider: ai.provider,
        faqEntryId: createdFaq.id,
        messageId: saved.id,
      });
    }

    // 3. Если API-ключи не настроены — честный fallback + запись сообщения в БД для админки
    const fallbackReply = `По этому вопросу готового ответа в базе знаний пока нет, а внешний AI-ключ (Gemini/Groq) ещё не подключён. Позвоните мастеру-приёмщику по номеру ${content.settings.phone_primary} или оставьте заявку на сайте — мы перезвоним и уточним стоимость в сумах.`;

    const [saved] = await db
      .insert(chatMessages)
      .values({
        sessionId,
        userMessage: message,
        assistantReply: fallbackReply,
        replySource: "fallback",
        faqEntryId: null,
      })
      .returning();

    return NextResponse.json({
      reply: fallbackReply,
      source: "fallback" as const,
      messageId: saved.id,
    });
  } catch (error) {
    console.error("Assistant API failed:", error);
    return NextResponse.json(
      { error: "Не удалось обработать запрос ассистента" },
      { status: 500 }
    );
  }
}
