"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

export interface AdminFaqItem {
  id: number;
  question: string;
  keywords: string;
  answer: string;
  source: string;
  updatedAt: string;
}

interface FaqTabProps {
  items: AdminFaqItem[];
  onRefresh: () => Promise<void>;
  onNotice: (text: string) => void;
  onError: (text: string) => void;
}

export function FaqTab({ items, onRefresh, onNotice, onError }: FaqTabProps) {
  const [search, setSearch] = useState("");
  const [filterSource, setFilterSource] = useState<"all" | "admin" | "ai">("all");
  const [newQuestion, setNewQuestion] = useState("");
  const [newKeywords, setNewKeywords] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editQuestion, setEditQuestion] = useState("");
  const [editKeywords, setEditKeywords] = useState("");
  const [editAnswer, setEditAnswer] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filterSource !== "all" && item.source !== filterSource) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [items, search, filterSource]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/faq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: newQuestion,
          keywords: newKeywords,
          answer: newAnswer,
          source: "admin",
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onError(data.error || "Не удалось добавить запись в базу знаний");
        return;
      }
      setNewQuestion("");
      setNewKeywords("");
      setNewAnswer("");
      onNotice("Ответ и ключевые слова добавлены в базу знаний.");
      await onRefresh();
    } catch {
      onError("Ошибка сети при создании записи FAQ");
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveEdit(id: number) {
    try {
      const res = await fetch(`/api/admin/faq/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: editQuestion,
          keywords: editKeywords,
          answer: editAnswer,
          source: "admin",
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onError(data.error || "Не удалось обновить запись FAQ");
        return;
      }
      setEditingId(null);
      onNotice("Запись базы знаний обновлена.");
      await onRefresh();
    } catch {
      onError("Ошибка сети при обновлении FAQ");
    }
  }

  async function handleDelete(id: number) {
    try {
      const res = await fetch(`/api/admin/faq/${id}`, { method: "DELETE" });
      if (!res.ok) {
        onError("Не удалось удалить запись FAQ");
        return;
      }
      onNotice("Запись удалена из базы знаний.");
      await onRefresh();
    } catch {
      onError("Ошибка сети при удалении FAQ");
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
      >
        <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
          Добавить ответ и теги в базу знаний AI
        </h2>
        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
          Ассистент ищет совпадения сначала по вопросу и ключевым словам/тегам, а затем (если ответа нет) обращается к Gemini/Groq.
        </p>

        <div className="mt-4 space-y-3">
          <input
            type="text"
            required
            placeholder="Вопрос или фраза клиента (например: Привет / Сколько стоит замена тормозной жидкости?)"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
          />
          <input
            type="text"
            placeholder="Ключевые слова / теги через запятую (например: привет, салом, здравствуйте)"
            value={newKeywords}
            onChange={(e) => setNewKeywords(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent)] sm:text-sm"
          />
          <textarea
            rows={3}
            required
            placeholder="Готовый ответ ассистента с ценой в узбекских сумах..."
            value={newAnswer}
            onChange={(e) => setNewAnswer(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{creating ? "Сохранение..." : "Добавить в базу знаний"}</span>
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по вопросам, тегам и ответам..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)] sm:max-w-sm"
          />

          <div className="flex gap-2">
            {(["all", "admin", "ai"] as const).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setFilterSource(src)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  filterSource === src
                    ? "bg-[var(--accent)] text-white"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]"
                }`}
              >
                {src === "all" ? "Все" : src === "admin" ? "Из админки" : "От AI"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
          {filtered.length === 0 ? (
            <p className="p-6 text-sm text-[var(--ink-secondary)]">
              По текущему фильтру записей не найдено.
            </p>
          ) : (
            filtered.map((item) => {
              const tags = item.keywords
                .split(/[,;]+/)
                .map((t) => t.trim())
                .filter(Boolean);

              return (
                <div key={item.id} className="p-4">
                  {editingId === item.id ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editQuestion}
                        onChange={(e) => setEditQuestion(e.target.value)}
                        placeholder="Вопрос"
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                      />
                      <input
                        type="text"
                        value={editKeywords}
                        onChange={(e) => setEditKeywords(e.target.value)}
                        placeholder="Ключевые слова / теги через запятую"
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs text-[var(--ink-primary)] sm:text-sm"
                      />
                      <textarea
                        rows={3}
                        value={editAnswer}
                        onChange={(e) => setEditAnswer(e.target.value)}
                        placeholder="Ответ"
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => void handleSaveEdit(item.id)}
                          className="rounded-lg bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white"
                        >
                          Сохранить
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg border border-[var(--border-subtle)] px-4 py-1.5 text-xs text-[var(--ink-secondary)]"
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[var(--ink-primary)]">
                            {item.question}
                          </span>
                          <span className="rounded border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]">
                            {item.source === "admin" ? "Админка" : "Сохранено AI"}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                          {item.answer}
                        </p>
                        {tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] text-[#60A5FA]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditQuestion(item.question);
                            setEditKeywords(item.keywords);
                            setEditAnswer(item.answer);
                          }}
                          className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--ink-primary)] hover:border-[var(--accent)]"
                        >
                          Редактировать
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(item.id)}
                          aria-label={`Удалить вопрос ${item.question}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/30 text-red-300 hover:bg-red-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
