import { NextResponse } from "next/server";
import { hasDatabaseUrl } from "@/db";
import { findMatchingFaq } from "@/lib/ai-assistant";
import { sendTelegramBotMessage } from "@/lib/telegram";

interface TelegramUpdate {
  message?: {
    chat?: { id?: number | string };
    text?: string;
    from?: { first_name?: string };
  };
}

export async function POST(request: Request) {
  let update: TelegramUpdate;
  try {
    update = (await request.json()) as TelegramUpdate;
  } catch {
    return NextResponse.json({ ok: true });
  }

  const chatId = update.message?.chat?.id;
  const text = update.message?.text?.trim();

  if (!chatId || !text) {
    return NextResponse.json({ ok: true });
  }

  if (text.startsWith("/start")) {
    const firstName = update.message?.from?.first_name;
    const greeting = [
      firstName
        ? `Здравствуйте, ${firstName}! Это бот автосервиса <b>USTA AUTO</b> (Ташкент).`
        : "Здравствуйте! Это бот автосервиса <b>USTA AUTO</b> (Ташкент).",
      "В Mini App вы можете посмотреть актуальный прайс в узбекских сумах, задать вопрос AI-мастеру и записаться на подъёмник.",
    ].join("\n\n");

    await sendTelegramBotMessage(chatId, greeting, true);
    return NextResponse.json({ ok: true });
  }

  if (hasDatabaseUrl()) {
    try {
      const faqMatch = await findMatchingFaq(text);
      if (faqMatch) {
        await sendTelegramBotMessage(chatId, faqMatch.answer, true);
        return NextResponse.json({ ok: true, matchedFaqId: faqMatch.id });
      }
    } catch (error) {
      console.warn("Telegram webhook FAQ lookup failed:", error);
    }
  }

  await sendTelegramBotMessage(
    chatId,
    "Откройте Mini App кнопкой ниже, чтобы посмотреть прайс в сумах, пообщаться с AI-мастером или оставить заявку по номеру +998.",
    true
  );

  return NextResponse.json({ ok: true });
}
