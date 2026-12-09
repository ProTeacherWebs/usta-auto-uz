"use client";

import Link from "next/link";
import Script from "next/script";
import { useCallback, useId, useMemo, useRef, useState } from "react";
import { Check, Loader2, MessageSquare, Send, Wrench } from "lucide-react";
import {
  SERVICE_CATEGORIES,
  type ServiceItem,
  type SiteSettingsMap,
} from "@/lib/default-data";
import {
  formatUzPhoneInput,
  formatUzs,
  normalizeUzPhone,
} from "@/lib/format";

interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  initDataUnsafe?: {
    user?: {
      id?: number;
      first_name?: string;
      last_name?: string;
      username?: string;
    };
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

interface TelegramMiniAppProps {
  settings: SiteSettingsMap;
  services: ServiceItem[];
}

type MiniTab = "price" | "booking" | "assistant";

interface MiniChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  source?: "db" | "ai" | "fallback";
}

export function TelegramMiniApp({ settings, services }: TelegramMiniAppProps) {
  const [tab, setTab] = useState<MiniTab>("price");
  const [category, setCategory] = useState<string>("Все");

  const [tgUserId, setTgUserId] = useState<string | undefined>(undefined);
  const [tgUsername, setTgUsername] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [carModel, setCarModel] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const reactId = useId();
  const sessionIdRef = useRef(`tg-${reactId}`);
  const msgCounterRef = useRef(1);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<MiniChatTurn[]>([
    {
      id: "tg-welcome",
      role: "assistant",
      text: "Здравствуйте! Спросите стоимость работ в сумах, сроки или адрес сервиса.",
      source: "db",
    },
  ]);

  const handleTelegramScriptLoad = useCallback(() => {
    const wa = window.Telegram?.WebApp;
    if (!wa) return;
    wa.ready();
    wa.expand();
    wa.setHeaderColor?.("#090A0D");
    wa.setBackgroundColor?.("#090A0D");

    const user = wa.initDataUnsafe?.user;
    if (user?.id) {
      setTgUserId(String(user.id));
    }
    if (user?.username) {
      setTgUsername(user.username);
    }
    if (user?.first_name) {
      const fullName = [user.first_name, user.last_name]
        .filter(Boolean)
        .join(" ")
        .trim();
      setName((prev) => (prev.trim() ? prev : fullName));
    }
  }, []);

  const filteredServices = useMemo(() => {
    if (category === "Все") return services;
    return services.filter((item) => item.category === category);
  }, [services, category]);

  function chooseServiceForBooking(title: string) {
    setSelectedService(title);
    setFormSuccess(null);
    setFormError(null);
    setTab("booking");
  }

  async function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setFormError("Укажите ваше имя (минимум 2 символа).");
      return;
    }

    const normalized = normalizeUzPhone(phone);
    if (!normalized) {
      setFormError("Введите корректный номер Узбекистана (+998 XX XXX XX XX).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          phone: normalized,
          carModel: carModel.trim(),
          serviceName: selectedService.trim(),
          message: message.trim(),
          source: "telegram",
          telegramUserId: tgUserId,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(data.error || "Не удалось отправить заявку.");
        return;
      }
      setFormSuccess(
        `Заявка принята для ${normalized}. Уведомление отправлено в бот и в админ-панель сервиса.`
      );
      setCarModel("");
      setMessage("");
    } catch {
      setFormError("Ошибка сети при отправке заявки.");
    } finally {
      setSubmitting(false);
    }
  }

  async function sendChatQuestion(e: React.FormEvent) {
    e.preventDefault();
    const question = chatInput.trim();
    if (!question || chatLoading) return;

    const userId = `u-${msgCounterRef.current++}`;
    setChatHistory((prev) => [
      ...prev,
      { id: userId, role: "user", text: question },
    ]);
    setChatInput("");
    setChatLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question,
          sessionId: tgUserId ? `tg-user-${tgUserId}` : sessionIdRef.current,
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        source?: "db" | "ai" | "fallback";
        error?: string;
      };
      const replyId = `a-${msgCounterRef.current++}`;
      setChatHistory((prev) => [
        ...prev,
        {
          id: replyId,
          role: "assistant",
          text: data.reply || data.error || "Не удалось получить ответ.",
          source: data.source,
        },
      ]);
    } catch {
      const replyId = `a-${msgCounterRef.current++}`;
      setChatHistory((prev) => [
        ...prev,
        {
          id: replyId,
          role: "assistant",
          text: "Ошибка соединения с сервером ассистента.",
          source: "fallback",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] pb-20">
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
        onLoad={handleTelegramScriptLoad}
      />

      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[#090A0D]/95 px-4 py-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-base font-bold">
              {settings.brand_name}
            </h1>
            <p className="font-mono text-[11px] text-[var(--ink-secondary)]">
              {tgUsername ? `@${tgUsername} · ` : ""}Ташкент · UZS
            </p>
          </div>
          <Link
            href="/"
            className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-white"
          >
            Сайт
          </Link>
        </div>
      </header>

      <main className="flex-1 p-4">
        {tab === "price" && (
          <div className="space-y-4">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {SERVICE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium ${
                    category === cat
                      ? "bg-[var(--accent)] text-white"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <ul className="space-y-3">
              {filteredServices.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-white">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {item.description}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-sm font-semibold text-[#60A5FA]">
                      {formatUzs(item.priceUzs)}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                    <span className="font-mono text-[11px] text-[var(--ink-secondary)]">
                      {item.category} · {item.duration}
                    </span>
                    <button
                      type="button"
                      onClick={() => chooseServiceForBooking(item.title)}
                      className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Записаться
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === "booking" && (
          <form
            onSubmit={handleBookingSubmit}
            noValidate
            className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
          >
            <div>
              <h2 className="font-display text-base font-bold">
                Запись на подъёмник
              </h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                Заявка попадёт в админ-панель и в Telegram-бот сервиса.
              </p>
            </div>

            <div>
              <label
                htmlFor="tg-name"
                className="block text-xs font-semibold text-[var(--ink-primary)]"
              >
                Ваше имя *
              </label>
              <input
                id="tg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Азиз"
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="tg-phone"
                className="block text-xs font-semibold text-[var(--ink-primary)]"
              >
                Телефон (+998) *
              </label>
              <input
                id="tg-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(formatUzPhoneInput(e.target.value))}
                placeholder="+998 90 123 45 67"
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="tg-car"
                className="block text-xs font-semibold text-[var(--ink-primary)]"
              >
                Марка и модель авто
              </label>
              <input
                id="tg-car"
                type="text"
                value={carModel}
                onChange={(e) => setCarModel(e.target.value)}
                placeholder="Chevrolet Cobalt"
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="tg-service"
                className="block text-xs font-semibold text-[var(--ink-primary)]"
              >
                Услуга
              </label>
              <select
                id="tg-service"
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
              >
                <option value="">Нужна консультация</option>
                {services.map((item) => (
                  <option key={item.id} value={item.title}>
                    {item.title} ({formatUzs(item.priceUzs)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tg-msg"
                className="block text-xs font-semibold text-[var(--ink-primary)]"
              >
                Комментарий
              </label>
              <textarea
                id="tg-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Опишите проблему или удобное время"
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/40 bg-red-950/50 px-3 py-2 text-xs text-red-200"
              >
                {formError}
              </div>
            )}

            {formSuccess && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/50 px-3 py-2 text-xs text-emerald-200"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{submitting ? "Отправка..." : "Записаться"}</span>
            </button>
          </form>
        )}

        {tab === "assistant" && (
          <div className="flex h-[calc(100dvh-10.5rem)] flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {chatHistory.map((turn) => (
                <div
                  key={turn.id}
                  className={`flex flex-col ${
                    turn.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
                      turn.role === "user"
                        ? "bg-[var(--accent)] text-white"
                        : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                    }`}
                  >
                    {turn.text}
                  </div>
                  {turn.role === "assistant" && turn.source && (
                    <span className="mt-1 font-mono text-[10px] text-[var(--ink-secondary)]">
                      {turn.source === "db"
                        ? "База знаний"
                        : turn.source === "ai"
                          ? "AI-мастер"
                          : "Справка"}
                    </span>
                  )}
                </div>
              ))}
              {chatLoading && (
                <div className="inline-block rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--ink-secondary)]">
                  Подбираю ответ...
                </div>
              )}
            </div>

            <form
              onSubmit={sendChatQuestion}
              className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[#090A0D] p-3"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Вопрос по цене или ремонту..."
                className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
                aria-label="Отправить сообщение"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-white disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </main>

      <nav
        aria-label="Навигация Mini App"
        className="fixed inset-x-0 bottom-0 z-30 mx-auto grid max-w-md grid-cols-3 border-t border-[var(--border-subtle)] bg-[#090A0D]/95 backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => setTab("price")}
          className={`flex flex-col items-center gap-1 py-2.5 text-xs font-medium ${
            tab === "price" ? "text-[#60A5FA]" : "text-[var(--ink-secondary)]"
          }`}
        >
          <Wrench className="h-4 w-4" aria-hidden="true" />
          <span>Прайс</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("booking")}
          className={`flex flex-col items-center gap-1 py-2.5 text-xs font-medium ${
            tab === "booking" ? "text-[#60A5FA]" : "text-[var(--ink-secondary)]"
          }`}
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>Запись</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("assistant")}
          className={`flex flex-col items-center gap-1 py-2.5 text-xs font-medium ${
            tab === "assistant"
              ? "text-[#60A5FA]"
              : "text-[var(--ink-secondary)]"
          }`}
        >
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span>AI-мастер</span>
        </button>
      </nav>
    </div>
  );
}
