export interface TelegramFeedbackPayload {
  id: number;
  name: string;
  phone: string;
  carModel: string;
  serviceName: string;
  message: string;
  source: string;
}

export interface TelegramSendResult {
  sent: boolean;
  reason?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function sendFeedbackToTelegram(
  payload: TelegramFeedbackPayload
): Promise<TelegramSendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    return { sent: false, reason: "not_configured" };
  }

  const originLabel =
    payload.source === "telegram" ? "Telegram Mini App" : "Сайт (веб-форма)";

  const lines = [
    `<b>Новая заявка #${payload.id} — USTA AUTO</b>`,
    `<b>Источник:</b> ${escapeHtml(originLabel)}`,
    `<b>Имя:</b> ${escapeHtml(payload.name)}`,
    `<b>Телефон:</b> <code>${escapeHtml(payload.phone)}</code>`,
    payload.carModel
      ? `<b>Автомобиль:</b> ${escapeHtml(payload.carModel)}`
      : null,
    payload.serviceName
      ? `<b>Услуга:</b> ${escapeHtml(payload.serviceName)}`
      : null,
    payload.message
      ? `<b>Комментарий:</b> ${escapeHtml(payload.message)}`
      : null,
  ].filter(Boolean);

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
          parse_mode: "HTML",
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.warn("Telegram sendMessage failed:", response.status, errorText);
      return { sent: false, reason: `http_${response.status}` };
    }

    return { sent: true };
  } catch (error) {
    console.warn("Telegram request error:", error);
    return { sent: false, reason: "network_error" };
  }
}

export async function sendTelegramBotMessage(
  chatId: number | string,
  text: string,
  withMiniAppButton = false
): Promise<TelegramSendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) {
    return { sent: false, reason: "not_configured" };
  }

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "").trim().replace(/\/$/, "");
  const canAttachWebApp = withMiniAppButton && appUrl.startsWith("https://");

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML",
          ...(canAttachWebApp
            ? {
                reply_markup: {
                  inline_keyboard: [
                    [
                      {
                        text: "Открыть USTA AUTO",
                        web_app: { url: `${appUrl}/tg` },
                      },
                    ],
                  ],
                },
              }
            : {}),
        }),
      }
    );

    if (!response.ok) {
      return { sent: false, reason: `http_${response.status}` };
    }

    return { sent: true };
  } catch {
    return { sent: false, reason: "network_error" };
  }
}
