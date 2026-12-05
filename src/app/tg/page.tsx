import Link from "next/link";

export default function TelegramPlaceholderPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
        <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
          USTA AUTO — Telegram Mini App
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          Мобильный интерфейс Mini App и отправка заявок в Telegram-бота подключаются на Этапе 5.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-md bg-[var(--ink-primary)] px-4 py-2 text-sm font-medium text-white"
        >
          Открыть основной сайт
        </Link>
      </div>
    </main>
  );
}
