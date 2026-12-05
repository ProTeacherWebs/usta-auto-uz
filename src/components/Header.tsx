"use client";

import Link from "next/link";
import { Menu, Phone, X } from "lucide-react";
import { useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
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
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  const prefersReduced = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setIsScrolled(latest > 32);

    if (prefersReduced || mobileOpen) {
      setIsHidden(false);
      return;
    }

    if (latest > 240 && latest > previous + 4) {
      setIsHidden(true);
    } else if (latest < previous - 4 || latest <= 160) {
      setIsHidden(false);
    }
  });

  return (
    <motion.header
      initial={prefersReduced ? false : { y: -24, opacity: 0 }}
      animate={{
        y: isHidden && !mobileOpen ? -72 : 0,
        opacity: 1,
      }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        isScrolled
          ? "border-b border-[var(--border-subtle)] bg-[#090A0D]/92 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md"
          : "border-b border-transparent bg-[#090A0D]/45 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-7">
          <Link
            href="/"
            className="whitespace-nowrap font-display text-base font-bold tracking-tight text-[var(--ink-primary)] transition-opacity hover:opacity-85 sm:text-lg"
          >
            {settings.brand_name}
          </Link>

          <nav
            aria-label="Основная навигация"
            onMouseLeave={() => setHoveredHref(null)}
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isHovered = hoveredHref === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  onFocus={() => setHoveredHref(item.href)}
                  onBlur={() => setHoveredHref(null)}
                  className="relative whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  {isHovered && (
                    <motion.span
                      layoutId="header-nav-hover"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-lg bg-white/[0.08]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={`tel:${settings.phone_primary.replace(/[^\d+]/g, "")}`}
            className="hidden items-center gap-2 whitespace-nowrap font-mono text-sm font-medium text-[var(--ink-primary)] transition-colors hover:text-[#60A5FA] sm:inline-flex"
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-transform active:scale-[0.96] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Полоса прогресса скролла */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: prefersReduced ? 0 : progressScale }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[var(--accent)]"
      />

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-[var(--border-subtle)] bg-[#090A0D] px-4 lg:hidden"
          >
            <nav aria-label="Мобильная навигация" className="flex flex-col gap-3 py-4">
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
              <a
                href={`tel:${settings.phone_primary.replace(/[^\d+]/g, "")}`}
                className="mt-1 inline-flex items-center gap-2 font-mono text-sm font-medium text-[#60A5FA]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {settings.phone_primary}
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
