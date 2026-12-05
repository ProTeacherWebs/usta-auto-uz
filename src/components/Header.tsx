"use client";

import Link from "next/link";
import { Phone, X } from "lucide-react";
import { useEffect, useState } from "react";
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

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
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
              className="relative inline-flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-transform active:scale-[0.95] lg:hidden"
            >
              <motion.span
                aria-hidden="true"
                animate={
                  mobileOpen
                    ? { rotate: 45, y: 3.5 }
                    : { rotate: 0, y: 0 }
                }
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="block h-[2px] w-5 rounded-full bg-current"
              />
              <motion.span
                aria-hidden="true"
                animate={
                  mobileOpen
                    ? { rotate: -45, y: -3.5 }
                    : { rotate: 0, y: 0 }
                }
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="block h-[2px] w-5 rounded-full bg-current"
              />
            </button>
          </div>
        </div>

        {/* Полоса прогресса скролла */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: prefersReduced ? 0 : progressScale }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[var(--accent)]"
        />
      </motion.header>

      {/* Выезжающая адаптивная навигация */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              aria-hidden="true"
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.26 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Мобильное меню"
              initial={prefersReduced ? false : { x: "100%" }}
              animate={{ x: "0%" }}
              exit={prefersReduced ? undefined : { x: "100%" }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 right-0 flex w-[min(86vw,340px)] flex-col justify-between border-l border-[var(--border-subtle)] bg-[#090A0D]/96 p-6 shadow-2xl backdrop-blur-xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                  <span className="font-display text-base font-bold text-[var(--ink-primary)]">
                    {settings.brand_name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Закрыть меню"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-transform active:scale-[0.95]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav aria-label="Мобильная навигация" className="mt-6 flex flex-col gap-1.5">
                  {NAV_ITEMS.map((item, index) => (
                    <motion.a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      initial={prefersReduced ? false : { opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.28,
                        delay: prefersReduced ? 0 : 0.06 + index * 0.045,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="flex items-center justify-between rounded-lg px-3 py-3 text-base font-medium text-[var(--ink-primary)] transition-colors hover:bg-white/[0.06] active:scale-[0.98]"
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs text-[var(--ink-secondary)]">
                        0{index + 1}
                      </span>
                    </motion.a>
                  ))}
                </nav>
              </div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: prefersReduced ? 0 : 0.25,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="space-y-4 border-t border-[var(--border-subtle)] pt-5"
              >
                <div>
                  <div className="text-xs text-[var(--ink-secondary)]">
                    Приёмка автосервиса
                  </div>
                  <a
                    href={`tel:${settings.phone_primary.replace(/[^\d+]/g, "")}`}
                    className="mt-1 inline-flex items-center gap-2 font-mono text-sm font-medium text-[#60A5FA]"
                  >
                    <Phone className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    {settings.phone_primary}
                  </a>
                  <div className="mt-1 font-mono text-xs text-[var(--ink-secondary)]">
                    {settings.work_hours}
                  </div>
                </div>

                <a
                  href="#booking"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 w-full items-center justify-center whitespace-nowrap rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98]"
                >
                  Записаться
                </a>
              </motion.div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
