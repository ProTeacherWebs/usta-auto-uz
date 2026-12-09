"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

export interface AdminChatMessageItem {
  id: number;
  sessionId: string;
  userMessage: string;
  assistantReply: string;
  replySource: string;
  createdAt: string;
}

interface MessagesTabProps {
  items: AdminChatMessageItem[];
  onRefresh: () => Promise<void>;
  onNotice: (text: string) => void;
  onError: (text: string) => void;
}

export function MessagesTab({
  items,
  onRefresh,
  onNotice,
  onError,
}: MessagesTabProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editUserMsg, setEditUserMsg] = useState("");
  const [editReply, setEditReply] = useState("");
  const [saving, setSaving] = useState(false);

  async function saveEdit(id: number) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userMessage: editUserMsg,
          assistantReply: editReply,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onError(data.error || "Не удалось обновить сообщение");
        return;
      }
      setEditingId(null);
      onNotice("Сообщение пользователя обновлено.");
      await onRefresh();
    } catch {
      onError("Ошибка сети при обновлении сообщения");
    } finally {
      setSaving(false);
    }
  }

  async function removeMessage(id: number) {
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        onError("Не удалось удалить сообщение");
        return;
      }
      onNotice("Сообщение удалено из базы.");
      await onRefresh();
    } catch {
      onError("Ошибка сети при удалении сообщения");
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
          Сообщения пользователей из чата ассистента
        </h2>
        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
          Вы можете редактировать текст вопроса и ответа или удалить любое сообщение из истории.
        </p>
      </div>

      <div className="mt-4 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        {items.length === 0 ? (
          <p className="p-6 text-sm text-[var(--ink-secondary)]">
            Сообщений от пользователей пока нет. Они появятся после диалогов в виджете ассистента.
          </p>
        ) : (
          items.map((msg) => (
            <div key={msg.id} className="p-4">
              {editingId === msg.id ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--ink-primary)]">
                      Сообщение пользователя
                    </label>
                    <textarea
                      rows={2}
                      value={editUserMsg}
                      onChange={(e) => setEditUserMsg(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--ink-primary)]">
                      Ответ ассистента
                    </label>
                    <textarea
                      rows={3}
                      value={editReply}
                      onChange={(e) => setEditReply(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void saveEdit(msg.id)}
                      className="rounded-lg bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                    >
                      {saving ? "Сохранение..." : "Сохранить"}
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
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--ink-secondary)]">
                      <span>#{msg.id}</span>
                      <span>·</span>
                      <span>
                        Источник:{" "}
                        {msg.replySource === "db"
                          ? "БД"
                          : msg.replySource === "ai"
                            ? "AI"
                            : "Fallback"}
                      </span>
                      <span>·</span>
                      <span>{new Date(msg.createdAt).toLocaleString("ru-RU")}</span>
                    </div>
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      Вопрос: {msg.userMessage}
                    </p>
                    <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                      Ответ: {msg.assistantReply}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(msg.id);
                        setEditUserMsg(msg.userMessage);
                        setEditReply(msg.assistantReply);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--ink-primary)] hover:border-[var(--accent)]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Редактировать</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void removeMessage(msg.id)}
                      aria-label={`Удалить сообщение #${msg.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-300 hover:bg-red-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Удалить</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
