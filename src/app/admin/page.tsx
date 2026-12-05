import Link from "next/link";

export default function AdminPlaceholderPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-12">
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
        <h1 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
          Админ-панель USTA AUTO
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          Модуль управления контентом, базой знаний AI и сообщениями пользователей подключается на Этапе 4 после настройки базы Neon.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-md bg-[var(--ink-primary)] px-4 py-2 text-sm font-medium text-white"
        >
          Вернуться на сайт
        </Link>
      </div>
    </main>
  );
}
