"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageSquare, Send, X } from "lucide-react";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  source?: "db" | "ai" | "fallback";
}

const SUGGESTED_QUESTIONS = [
  "Сколько стоит замена масла?",
  "Где вы находитесь и какой график работы?",
  "Сколько стоит компьютерная диагностика?",
];

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const reactId = useId();
  const sessionIdRef = useRef<string>(`web-${reactId}`);
  const msgCounterRef = useRef<number>(1);
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Здравствуйте! Я консультант USTA AUTO. Подскажу цены в сумах, сроки ремонта и график работы сервиса.",
      source: "db",
    },
  ]);

  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      sessionIdRef.current = crypto.randomUUID();
    }
  }, []);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  async function sendQuestion(rawText: string) {
    const question = rawText.trim();
    if (!question || loading) return;

    const userTurnId = `u-${msgCounterRef.current++}`;
    const userTurn: ChatTurn = {
      id: userTurnId,
      role: "user",
      text: question,
    };
    setMessages((prev) => [...prev, userTurn]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question,
          sessionId: sessionIdRef.current,
        }),
      });

      if (response.status === 404) {
        const replyId = `a-${msgCounterRef.current++}`;
        setMessages((prev) => [
          ...prev,
          {
            id: replyId,
            role: "assistant",
            text: "Серверная часть ассистента (Neon + Gemini/Groq) подключается на 3-м этапе. Пока вы можете ознакомиться с прайсом в сумах на странице.",
            source: "fallback",
          },
        ]);
        return;
      }

      const data = (await response.json()) as {
        reply?: string;
        source?: "db" | "ai" | "fallback";
        error?: string;
      };

      const replyId = `a-${msgCounterRef.current++}`;
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          role: "assistant",
          text:
            data.reply ||
            data.error ||
            "Не удалось получить ответ. Попробуйте переформулировать вопрос.",
          source: data.source,
        },
      ]);
    } catch {
      const replyId = `a-${msgCounterRef.current++}`;
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          role: "assistant",
          text: "Ошибка соединения с сервером ассистента. Попробуйте ещё раз.",
          source: "fallback",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void sendQuestion(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.section
            aria-label="Чат с AI-ассистентом автосервиса"
            data-lenis-prevent
            data-lenis-prevent-wheel
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mb-3 flex h-[470px] w-[min(calc(100vw-2.5rem),380px)] flex-col overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[#111318] shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[#090A0D] px-4 py-3 text-white">
              <div>
                <h3 className="font-display text-sm font-semibold">
                  Ассистент USTA AUTO
                </h3>
                <p className="text-xs text-[var(--ink-secondary)]">
                  База знаний сервиса и AI-консультант
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Закрыть чат ассистента"
                className="rounded p-1.5 text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              data-lenis-prevent
              data-lenis-prevent-wheel
              className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-[#090A0D] p-4"
            >
              {messages.map((item) => (
                <div
                  key={item.id}
                  className={`flex flex-col ${
                    item.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                      item.role === "user"
                        ? "bg-[var(--accent)] text-white"
                        : "border border-[var(--border-subtle)] bg-[#181C24] text-[var(--ink-primary)]"
                    }`}
                  >
                    {item.text}
                  </div>
                  {item.role === "assistant" && item.source && (
                    <span className="mt-1 font-mono text-[10px] text-[var(--ink-secondary)]">
                      {item.source === "db"
                        ? "Источник: база знаний"
                        : item.source === "ai"
                          ? "Источник: AI-мастер (сохранено в БД)"
                          : "Справка"}
                    </span>
                  )}
                </div>
              ))}

              {loading && (
                <div className="inline-block rounded-lg border border-[var(--border-subtle)] bg-[#181C24] px-3.5 py-2 text-xs text-[var(--ink-secondary)]">
                  Подбираю ответ...
                </div>
              )}
              <div ref={listEndRef} />
            </div>

            <div className="border-t border-[var(--border-subtle)] bg-[#111318] px-3 py-2">
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendQuestion(q)}
                    className="rounded border border-[var(--border-subtle)] bg-[#181C24] px-2 py-1 text-left text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[#111318] p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Задайте вопрос по ремонту или цене..."
                aria-label="Сообщение ассистенту"
                className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[#090A0D] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-neutral-400 outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Отправить вопрос"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-white transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Свернуть AI-ассистента" : "Открыть AI-ассистента"}
        className="inline-flex min-h-12 items-center gap-2.5 whitespace-nowrap rounded-lg border border-white/20 bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_32px_rgba(37,99,235,0.38)] transition-all hover:-translate-y-0.5 hover:bg-[var(--accent-hover)] active:scale-[0.98]"
      >
        <MessageSquare className="h-4 w-4" aria-hidden="true" />
        <span>{open ? "Свернуть" : "Спросить мастера"}</span>
      </button>
    </div>
  );
}
