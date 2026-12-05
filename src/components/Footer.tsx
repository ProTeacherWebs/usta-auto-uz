import Link from "next/link";
import type { SiteSettingsMap } from "@/lib/default-data";

interface FooterProps {
  settings: SiteSettingsMap;
}

export function Footer({ settings }: FooterProps) {
  return (
    <footer className="bg-[#0B0C0E] py-12 text-sm text-[var(--ink-secondary)]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 border-b border-[var(--border-subtle)] pb-10 sm:flex-row sm:items-start sm:justify-between">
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
            <a href="#diagnostic-showcase" className="hover:text-[var(--accent)]">
              Диагностика
            </a>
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

        <div
          aria-hidden="true"
          className="mt-8 select-none font-display text-[clamp(2.4rem,9vw,6.8rem)] font-bold leading-none tracking-tight text-white/[0.06]"
        >
          {settings.brand_name}
        </div>
      </div>
    </footer>
  );
}
