import Link from "next/link";
import type { SiteSettingsMap } from "@/lib/default-data";

interface FooterProps {
  settings: SiteSettingsMap;
}

export function Footer({ settings }: FooterProps) {
  return (
    <footer className="bg-[var(--bg-surface)] py-10 text-sm text-[var(--ink-secondary)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="max-w-md space-y-1.5">
          <div className="font-display text-base font-bold text-[var(--ink-primary)]">
            {settings.brand_name}
          </div>
          <p>{settings.address}</p>
          <p className="font-mono text-xs text-[var(--ink-primary)]">
            {settings.phone_primary} · {settings.phone_secondary}
          </p>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-[var(--ink-primary)]">
          <a href="#services" className="hover:text-[var(--accent)]">
            Прайс в сумах
          </a>
          <a href="#booking" className="hover:text-[var(--accent)]">
            Запись
          </a>
          <Link href="/tg" className="hover:text-[var(--accent)]">
            Telegram Mini App
          </Link>
          <Link href="/admin" className="hover:text-[var(--accent)]">
            Админ-панель
          </Link>
        </div>
      </div>
    </footer>
  );
}
