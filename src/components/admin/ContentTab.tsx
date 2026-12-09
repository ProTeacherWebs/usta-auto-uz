"use client";

import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import {
  SERVICE_CATEGORIES,
  type ServiceItem,
  type SiteSettingsMap,
} from "@/lib/default-data";
import { formatUzs } from "@/lib/format";

interface ContentTabProps {
  settings: SiteSettingsMap;
  services: ServiceItem[];
  onRefresh: () => Promise<void>;
  onNotice: (text: string) => void;
  onError: (text: string) => void;
}

const SETTINGS_FIELDS: Array<{
  key: keyof SiteSettingsMap;
  label: string;
  multiline?: boolean;
}> = [
  { key: "brand_name", label: "Название сервиса" },
  { key: "hero_title", label: "Заголовок Hero" },
  { key: "hero_subtitle", label: "Подзаголовок Hero", multiline: true },
  { key: "address", label: "Адрес (Ташкент)" },
  { key: "landmark", label: "Ориентир" },
  { key: "phone_primary", label: "Основной телефон (+998)" },
  { key: "phone_secondary", label: "Дополнительный телефон (+998)" },
  { key: "work_hours", label: "График работы" },
  { key: "workshop_title", label: "Заголовок секции «О цехе»" },
  {
    key: "workshop_description",
    label: "Описание секции «О цехе»",
    multiline: true,
  },
  { key: "telegram_handle", label: "Telegram-бот (@username)" },
];

export function ContentTab({
  settings,
  services,
  onRefresh,
  onNotice,
  onError,
}: ContentTabProps) {
  const [form, setForm] = useState<SiteSettingsMap>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("ТО");
  const [newPrice, setNewPrice] = useState("250000");
  const [newDuration, setNewDuration] = useState("45 мин");
  const [newDesc, setNewDesc] = useState("");
  const [addingService, setAddingService] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("ТО");
  const [editPrice, setEditPrice] = useState("0");
  const [editDuration, setEditDuration] = useState("");
  const [editDesc, setEditDesc] = useState("");

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onError(data.error || "Не удалось сохранить настройки");
        return;
      }
      onNotice("Тексты и контакты сайта сохранены в Neon.");
      await onRefresh();
    } catch {
      onError("Ошибка сети при сохранении настроек");
    } finally {
      setSavingSettings(false);
    }
  }

  async function addService(e: React.FormEvent) {
    e.preventDefault();
    setAddingService(true);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          category: newCategory,
          priceUzs: Number(newPrice),
          duration: newDuration,
          description: newDesc,
          sortOrder: services.length + 1,
          isActive: true,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onError(data.error || "Не удалось добавить услугу");
        return;
      }
      setNewTitle("");
      setNewDesc("");
      onNotice("Услуга добавлена в прайс-лист.");
      await onRefresh();
    } catch {
      onError("Ошибка сети при создании услуги");
    } finally {
      setAddingService(false);
    }
  }

  function startEditService(item: ServiceItem) {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditPrice(String(item.priceUzs));
    setEditDuration(item.duration);
    setEditDesc(item.description);
  }

  async function saveEditService(id: number) {
    try {
      const res = await fetch(`/api/admin/services/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          category: editCategory,
          priceUzs: Number(editPrice),
          duration: editDuration,
          description: editDesc,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onError(data.error || "Не удалось обновить услугу");
        return;
      }
      setEditingId(null);
      onNotice("Услуга обновлена.");
      await onRefresh();
    } catch {
      onError("Ошибка сети при обновлении услуги");
    }
  }

  async function toggleServiceActive(item: ServiceItem) {
    try {
      const res = await fetch(`/api/admin/services/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      if (!res.ok) {
        onError("Не удалось изменить статус услуги");
        return;
      }
      await onRefresh();
    } catch {
      onError("Ошибка сети при изменении статуса");
    }
  }

  async function deleteService(id: number) {
    try {
      const res = await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
      if (!res.ok) {
        onError("Не удалось удалить услугу");
        return;
      }
      onNotice("Услуга удалена из прайс-листа.");
      await onRefresh();
    } catch {
      onError("Ошибка сети при удалении услуги");
    }
  }

  const categoriesOnly = SERVICE_CATEGORIES.filter((c) => c !== "Все");

  return (
    <div className="space-y-8">
      <form
        onSubmit={saveSettings}
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
              Контент и контакты сайта
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Все изменения сразу отображаются на главной странице после обновления.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{savingSettings ? "Сохранение..." : "Сохранить контент"}</span>
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {SETTINGS_FIELDS.map((field) => (
            <div
              key={field.key}
              className={field.multiline ? "md:col-span-2" : undefined}
            >
              <label
                htmlFor={`setting-${field.key}`}
                className="block text-xs font-semibold text-[var(--ink-primary)]"
              >
                {field.label}
              </label>
              {field.multiline ? (
                <textarea
                  id={`setting-${field.key}`}
                  rows={2}
                  value={form[field.key]}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                />
              ) : (
                <input
                  id={`setting-${field.key}`}
                  type="text"
                  value={form[field.key]}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                />
              )}
            </div>
          ))}
        </div>
      </form>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
          Прайс-лист услуг (UZS)
        </h2>

        <form
          onSubmit={addService}
          className="mt-4 grid gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 md:grid-cols-12"
        >
          <input
            type="text"
            required
            placeholder="Название услуги"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)] md:col-span-4"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)] md:col-span-2"
          >
            {categoriesOnly.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            required
            placeholder="Цена в сумах"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)] md:col-span-2"
          />
          <input
            type="text"
            required
            placeholder="Время (45 мин)"
            value={newDuration}
            onChange={(e) => setNewDuration(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)] md:col-span-2"
          />
          <button
            type="submit"
            disabled={addingService}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] md:col-span-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Добавить</span>
          </button>
          <input
            type="text"
            required
            placeholder="Краткое описание работ..."
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)] md:col-span-12"
          />
        </form>

        <div className="mt-5 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
          {services.length === 0 ? (
            <p className="p-6 text-sm text-[var(--ink-secondary)]">
              Список услуг пуст. Добавьте первую позицию через форму выше.
            </p>
          ) : (
            services.map((item) => (
              <div key={item.id} className="p-4">
                {editingId === item.id ? (
                  <div className="grid gap-3 md:grid-cols-12">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] md:col-span-4"
                    />
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] md:col-span-2"
                    >
                      {categoriesOnly.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={0}
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-sm text-[var(--ink-primary)] md:col-span-2"
                    />
                    <input
                      type="text"
                      value={editDuration}
                      onChange={(e) => setEditDuration(e.target.value)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-sm text-[var(--ink-primary)] md:col-span-2"
                    />
                    <div className="flex gap-2 md:col-span-2">
                      <button
                        type="button"
                        onClick={() => void saveEditService(item.id)}
                        className="flex-1 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white"
                      >
                        Сохранить
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--ink-secondary)]"
                      >
                        Отмена
                      </button>
                    </div>
                    <input
                      type="text"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] md:col-span-12"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[var(--ink-primary)]">
                          {item.title}
                        </span>
                        <span className="rounded border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-xs text-[var(--ink-secondary)]">
                          {item.category}
                        </span>
                        {!item.isActive && (
                          <span className="rounded bg-amber-950/60 px-2 py-0.5 text-xs text-amber-300">
                            Скрыта
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-semibold text-[var(--ink-primary)]">
                        {formatUzs(item.priceUzs)}
                      </span>
                      <button
                        type="button"
                        onClick={() => void toggleServiceActive(item)}
                        className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      >
                        {item.isActive ? "Скрыть" : "Показать"}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditService(item)}
                        className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)] hover:border-[var(--accent)]"
                      >
                        Изменить
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteService(item.id)}
                        aria-label={`Удалить услугу ${item.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/30 text-red-300 hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
