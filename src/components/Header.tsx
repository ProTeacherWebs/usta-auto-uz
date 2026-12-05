"use client";

import Link from "next/link";
import { Menu, Phone, X } from "lucide-react";
import { useState } from "react";
import type { SiteSettingsMap } from "@/lib/default-data";

interface HeaderProps {
  settings: SiteSettingsMap;
}

const NAV_ITEMS = [
  { href: "#diagnostic-showcase", label: "Стенд" },
  { href: "#services", label: "Прайс" },
  { href: "#process", label: "Процесс" },
  { href: "#workshop", label: "О цехе" },
  { href: "#booking", label: "Контакты" },
];

export function Header({ settings }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[#0B0C0E]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-7">
          <Link
            href="/"
            className="whitespace-nowrap font-display text-base font-bold tracking-tight text-[var(--ink-primary)] sm:text-lg"
          >
            {settings.brand_name}
          </Link>

          <nav aria-label="Основная навигация" className="hidden items-center gap-5 lg:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/tg"
              className="whitespace-nowrap text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
            >
              Mini App
            </Link>
            <Link
              href="/admin"
              className="whitespace-nowrap text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
            >
              Админка
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={`tel:${settings.phone_primary.replace(/[^\d+]/g, "")}`}
            className="hidden items-center gap-2 whitespace-nowrap font-mono text-sm font-medium text-[var(--ink-primary)] transition-colors hover:text-[var(--accent)] sm:inline-flex"
          >
            <Phone className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>{settings.phone_primary}</span>
          </a>

          <a
            href="#booking"
            className="hidden min-h-10 items-center justify-center whitespace-nowrap rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98] sm:inline-flex"
          >
            Записаться
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[#0B0C0E] px-4 py-4 lg:hidden">
          <nav aria-label="Мобильная навигация" className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-base font-medium text-[var(--ink-primary)]"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/tg"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 text-base font-medium text-[var(--ink-primary)]"
            >
              Telegram Mini App
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 text-base font-medium text-[var(--ink-primary)]"
            >
              Админ-панель
            </Link>
            <a
              href={`tel:${settings.phone_primary.replace(/[^\d+]/g, "")}`}
              className="mt-1 inline-flex items-center gap-2 font-mono text-sm font-medium text-[var(--accent)]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {settings.phone_primary}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
