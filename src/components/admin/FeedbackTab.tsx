"use client";

import { Trash2 } from "lucide-react";

export interface AdminFeedbackItem {
  id: number;
  name: string;
  phone: string;
  carModel: string;
  serviceName: string;
  message: string;
  source: string;
  status: string;
  telegramSent: boolean;
  createdAt: string;
}

interface FeedbackTabProps {
  items: AdminFeedbackItem[];
  onRefresh: () => Promise<void>;
  onNotice: (text: string) => void;
  onError: (text: string) => void;
}

export function FeedbackTab({
  items,
  onRefresh,
  onNotice,
  onError,
}: FeedbackTabProps) {
  async function updateStatus(id: number, status: string) {
    try {
      const res = await fetch(`/api/admin/feedback/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        onError("Не удалось обновить статус заявки");
        return;
      }
      onNotice("Статус заявки обновлён.");
      await onRefresh();
    } catch {
      onError("Ошибка сети при обновлении статуса");
    }
  }

  async function deleteFeedback(id: number) {
    try {
      const res = await fetch(`/api/admin/feedback/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        onError("Не удалось удалить заявку");
        return;
      }
      onNotice("Заявка удалена.");
      await onRefresh();
    } catch {
      onError("Ошибка сети при удалении заявки");
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
          Заявки обратной связи (сайт и Telegram Mini App)
        </h2>
        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
          Новые обращения с сайта и из Mini App сохраняются здесь и отправляются в Telegram-бота.
        </p>
      </div>

      <div className="mt-4 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        {items.length === 0 ? (
          <p className="p-6 text-sm text-[var(--ink-secondary)]">
            Заявок пока нет. Они появятся после отправки формы записи на сайте или в Telegram Mini App.
          </p>
        ) : (
          items.map((req) => (
            <div
              key={req.id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-start"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    {req.name}
                  </span>
                  <span className="font-mono text-sm text-[#60A5FA]">
                    {req.phone}
                  </span>
                  <span className="rounded border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]">
                    {req.source === "telegram" ? "Telegram Mini App" : "Сайт"}
                  </span>
                  <span className="rounded border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]">
                    {req.telegramSent ? "В боте: да" : "В боте: нет"}
                  </span>
                </div>

                <div className="text-xs text-[var(--ink-secondary)]">
                  {req.carModel ? `Авто: ${req.carModel} · ` : ""}
                  {req.serviceName
                    ? `Услуга: ${req.serviceName}`
                    : "Общая консультация"}
                </div>

                {req.message && (
                  <p className="text-sm text-[var(--ink-primary)]">
                    {req.message}
                  </p>
                )}

                <div className="font-mono text-[11px] text-[var(--ink-secondary)]">
                  {new Date(req.createdAt).toLocaleString("ru-RU")}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <select
                  aria-label={`Статус заявки #${req.id}`}
                  value={req.status}
                  onChange={(e) => void updateStatus(req.id, e.target.value)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                >
                  <option value="new">Новая</option>
                  <option value="in_progress">В работе</option>
                  <option value="done">Завершена</option>
                </select>
                <button
                  type="button"
                  onClick={() => void deleteFeedback(req.id)}
                  aria-label={`Удалить заявку #${req.id}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/30 text-red-300 hover:bg-red-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
