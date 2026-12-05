import Link from "next/link";

export default function AdminPlaceholderPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-12">
      <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
        <h1 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
          Админ-панель USTA AUTO
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          Модуль управления контентом, базой знаний AI и сообщениями пользователей подключается на Этапе 4 после настройки базы Neon.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
        >
          Вернуться на сайт
        </Link>
      </div>
    </main>
  );
}
