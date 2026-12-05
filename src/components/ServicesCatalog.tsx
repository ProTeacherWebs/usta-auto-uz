"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SERVICE_CATEGORIES, type ServiceItem } from "@/lib/default-data";
import { formatUzs } from "@/lib/format";

interface ServicesCatalogProps {
  services: ServiceItem[];
  onSelectService: (serviceTitle: string) => void;
}

export function ServicesCatalog({
  services,
  onSelectService,
}: ServicesCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<string>("Все");

  const availableCategories = useMemo(() => {
    const existing = new Set(services.map((item) => item.category));
    return SERVICE_CATEGORIES.filter(
      (cat) => cat === "Все" || existing.has(cat)
    );
  }, [services]);

  const filtered = useMemo(() => {
    if (activeCategory === "Все") return services;
    return services.filter((item) => item.category === activeCategory);
  }, [services, activeCategory]);

  return (
    <section
      id="services"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              Прайс-лист на основные работы
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              Указана стоимость работ в узбекских сумах. Окончательную смету с учётом расходников фиксируем до подъёма автомобиля.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Фильтр услуг по категориям"
            className="flex flex-wrap gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1.5"
          >
            {availableCategories.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(category)}
                  className={`relative min-h-9 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors active:scale-[0.98] ${
                    isSelected
                      ? "text-white"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="service-tab-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-8 text-center text-sm text-[var(--ink-secondary)]"
              >
                В этой категории пока нет активных позиций. Выберите «Все» или уточните цену у ассистента.
              </motion.div>
            ) : (
              <ul className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((service) => (
                  <motion.li
                    key={service.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="grid gap-4 p-5 transition-colors hover:bg-white/[0.02] sm:grid-cols-12 sm:items-center sm:gap-6 sm:px-6"
                  >
                    <div className="sm:col-span-6">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                          {service.title}
                        </h3>
                        <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-xs text-[var(--ink-secondary)]">
                          {service.category}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {service.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:col-span-6 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <div className="font-mono text-base font-semibold text-[var(--ink-primary)] sm:text-lg">
                          {formatUzs(service.priceUzs)}
                        </div>
                        <div className="font-mono text-xs text-[var(--ink-secondary)]">
                          Время: {service.duration}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectService(service.title)}
                        className="min-h-10 shrink-0 whitespace-nowrap rounded-lg border border-[var(--border-strong)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition-all hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white active:scale-[0.98]"
                      >
                        Выбрать
                      </button>
                    </div>
                  </motion.li>
                ))}
              </ul>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
