"use client";

import { motion } from "motion/react";
import { MapPin, Clock, Wrench } from "lucide-react";
import type { ServiceItem, SiteSettingsMap } from "@/lib/default-data";
import { formatUzs } from "@/lib/format";

interface HeroSectionProps {
  settings: SiteSettingsMap;
  featuredServices: ServiceItem[];
  onSelectService: (serviceTitle: string) => void;
}

export function HeroSection({
  settings,
  featuredServices,
  onSelectService,
}: HeroSectionProps) {
  const quickEstimateList = featuredServices.slice(0, 4);

  return (
    <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-start lg:gap-12 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <h1 className="font-display text-3xl font-bold leading-[1.12] tracking-tight text-[var(--ink-primary)] sm:text-5xl">
            {settings.hero_title}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
            {settings.hero_subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#booking"
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              Записаться на подъёмник
            </a>
            <a
              href="#services"
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--ink-primary)] bg-transparent px-6 py-3 text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--ink-primary)] hover:text-white"
            >
              Смотреть прайс в сумах
            </a>
          </div>

          <dl className="mt-10 grid gap-4 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs font-semibold text-[var(--ink-primary)]">
                  Адрес мастерской
                </dt>
                <dd className="mt-0.5 text-sm text-[var(--ink-secondary)]">
                  {settings.address}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs font-semibold text-[var(--ink-primary)]">
                  График работы
                </dt>
                <dd className="mt-0.5 font-mono text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                  {settings.work_hours}
                </dd>
              </div>
            </div>
          </dl>
        </motion.div>

        <motion.aside
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Бланк ориентировочных цен"
          className="rounded-lg border border-[var(--ink-primary)] bg-[var(--bg-elevated)] p-5 shadow-[6px_6px_0px_0px_#141517] sm:p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                Быстрый выбор работ
              </span>
            </div>
            <span className="font-mono text-xs text-[var(--ink-secondary)]">
              UZS / Ташкент
            </span>
          </div>

          <ul className="divide-y divide-[var(--border-subtle)]">
            {quickEstimateList.map((service) => (
              <li key={service.id} className="py-3.5">
                <button
                  type="button"
                  onClick={() => onSelectService(service.title)}
                  className="group flex w-full items-start justify-between gap-3 text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent)]">
                      {service.title}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[var(--ink-secondary)]">
                      {service.category} · {service.duration}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-semibold text-[var(--ink-primary)]">
                    {formatUzs(service.priceUzs)}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-[var(--border-subtle)] pt-3.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            Нажмите на нужную позицию, чтобы сразу подставить её в заявку на запись, или задайте вопрос ассистенту в правом нижнем углу.
          </div>
        </motion.aside>
      </div>
    </section>
  );
}
