"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import type { ServiceItem } from "@/lib/default-data";
import { formatUzPhoneInput, normalizeUzPhone } from "@/lib/format";

interface BookingSectionProps {
  services: ServiceItem[];
  selectedService: string;
  onServiceChange: (value: string) => void;
}

export function BookingSection({
  services,
  selectedService,
  onServiceChange,
}: BookingSectionProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [carModel, setCarModel] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [successText, setSuccessText] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorText(null);
    setSuccessText(null);

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setErrorText("Укажите ваше имя (минимум 2 символа).");
      return;
    }

    const normalizedPhone = normalizeUzPhone(phone);
    if (!normalizedPhone) {
      setErrorText("Введите корректный номер Узбекистана в формате +998 XX XXX XX XX.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          phone: normalizedPhone,
          carModel: carModel.trim(),
          serviceName: selectedService.trim(),
          message: message.trim(),
          source: "web",
        }),
      });

      if (response.status === 404) {
        setSuccessText(
          `Заявка подготовлена для ${trimmedName} (${normalizedPhone}). Подключение к базе Neon будет активировано на следующем этапе.`
        );
        return;
      }

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setErrorText(data.error || "Не удалось отправить заявку. Попробуйте ещё раз.");
        return;
      }

      setSuccessText(
        `Заявка принята! Мастер-приёмщик свяжется по номеру ${normalizedPhone} в течение 15 минут.`
      );
      setName("");
      setPhone("+998 ");
      setCarModel("");
      setMessage("");
    } catch {
      setErrorText("Ошибка сети при отправке заявки. Позвоните нам или попробуйте снова.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="booking"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-14 sm:py-20"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
            Запись и обратная связь
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
            Оставьте контакты в формате Узбекистана (+998). Заявка сразу попадёт мастеру-приёмщику в панель управления и в Telegram-бот.
          </p>
          <div className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-sm text-[var(--ink-secondary)]">
            Осмотр и точный расчёт в узбекских сумах выполняются до начала ремонта. Если вы не знаете точную причину поломки, опишите симптомы в комментарии.
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 lg:col-span-7"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="booking-name"
                className="block text-xs font-semibold text-[var(--ink-primary)]"
              >
                Ваше имя *
              </label>
              <input
                id="booking-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Азиз"
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-neutral-400 outline-none transition-colors focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="booking-phone"
                className="block text-xs font-semibold text-[var(--ink-primary)]"
              >
                Телефон (+998) *
              </label>
              <input
                id="booking-phone"
                name="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(formatUzPhoneInput(e.target.value))}
                placeholder="+998 90 123 45 67"
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 font-mono text-sm text-[var(--ink-primary)] placeholder:text-neutral-400 outline-none transition-colors focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="booking-car"
                className="block text-xs font-semibold text-[var(--ink-primary)]"
              >
                Марка и модель авто
              </label>
              <input
                id="booking-car"
                name="carModel"
                type="text"
                value={carModel}
                onChange={(e) => setCarModel(e.target.value)}
                placeholder="Chevrolet Cobalt 2022"
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-neutral-400 outline-none transition-colors focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="booking-service"
                className="block text-xs font-semibold text-[var(--ink-primary)]"
              >
                Интересующая услуга
              </label>
              <select
                id="booking-service"
                name="serviceName"
                value={selectedService}
                onChange={(e) => onServiceChange(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--accent)]"
              >
                <option value="">Нужна консультация / осмотр</option>
                {services.map((item) => (
                  <option key={item.id} value={item.title}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="booking-message"
              className="block text-xs font-semibold text-[var(--ink-primary)]"
            >
              Комментарий или симптомы
            </label>
            <textarea
              id="booking-message"
              name="message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Например: стук справа на неровностях, желательно заехать после 17:00"
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-neutral-400 outline-none transition-colors focus:border-[var(--accent)]"
            />
          </div>

          {errorText && (
            <div
              role="alert"
              className="mt-4 rounded-md border border-red-500/40 bg-red-950/50 px-3.5 py-2.5 text-sm text-red-200"
            >
              {errorText}
            </div>
          )}

          {successText && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2 rounded-md border border-emerald-500/40 bg-emerald-950/50 px-3.5 py-2.5 text-sm text-emerald-200"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{successText}</span>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <span className="font-mono text-xs text-[var(--ink-secondary)]">
              Все цены рассчитываются в UZS
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{submitting ? "Отправка..." : "Записаться"}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
