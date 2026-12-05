"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { DiagnosticPresetProps } from "@/remotion/DiagnosticShowcase";
import { formatUzs } from "@/lib/format";

const RemotionPlayerClient = dynamic(
  () => import("./RemotionPlayerClient"),
  {
    ssr: false,
    loading: () => (
      <div className="flex aspect-video w-full items-center justify-center bg-[#0B0C0E] font-mono text-xs text-[var(--ink-secondary)]">
        Загрузка диагностического стенда...
      </div>
    ),
  }
);

interface RemotionShowcaseSectionProps {
  onSelectService: (serviceTitle: string) => void;
}

const PRESETS: DiagnosticPresetProps[] = [
  {
    carName: "Chevrolet Cobalt",
    scenarioTitle: "Плановое ТО + осмотр",
    serviceTarget: "Замена моторного масла и фильтра",
    durationLabel: "1 час 10 мин",
    items: [
      { label: "Замена моторного масла и фильтра", priceUzs: 280000 },
      { label: "Компьютерная диагностика OBD-II", priceUzs: 180000 },
      { label: "Контроль жидкостей и ходовой", priceUzs: 60000 },
    ],
    totalUzs: 520000,
  },
  {
    carName: "Kia K5",
    scenarioTitle: "Ходовая и 3D-геометрия",
    serviceTarget: "Диагностика и ремонт ходовой части",
    durationLabel: "2 часа 15 мин",
    items: [
      { label: "Диагностика и ремонт ходовой части", priceUzs: 350000 },
      { label: "Развал-схождение на 3D-стенде", priceUzs: 220000 },
      { label: "Проверка тормозных суппортов", priceUzs: 0 },
    ],
    totalUzs: 570000,
  },
  {
    carName: "BYD Song Plus",
    scenarioTitle: "Тормозная система и климат",
    serviceTarget: "Замена передних или задних тормозных колодок",
    durationLabel: "1 час 50 мин",
    items: [
      { label: "Замена тормозных колодок (ось)", priceUzs: 240000 },
      { label: "Обслуживание автокондиционера", priceUzs: 320000 },
      { label: "Сброс сервисных ошибок", priceUzs: 0 },
    ],
    totalUzs: 560000,
  },
];

export function RemotionShowcaseSection({
  onSelectService,
}: RemotionShowcaseSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReduced = useReducedMotion();
  const activePreset = PRESETS[activeIndex] ?? PRESETS[0];

  const inputProps = useMemo(() => activePreset, [activePreset]);

  return (
    <section
      id="diagnostic-showcase"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              Живой сценарий расчёта сметы в сумах
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              Выберите модель автомобиля, чтобы посмотреть на интерактивном стенде, как формируется ведомость работ и фиксируется цена до ремонта.
            </p>

            <div className="mt-6 space-y-2.5" role="tablist" aria-label="Сценарии диагностики">
              {PRESETS.map((preset, index) => {
                const isSelected = index === activeIndex;
                return (
                  <button
                    key={preset.carName}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveIndex(index)}
                    className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{preset.carName}</div>
                      <div className="text-xs opacity-80">{preset.scenarioTitle}</div>
                    </div>
                    <span className="font-mono text-sm font-semibold text-[var(--ink-primary)]">
                      {formatUzs(preset.totalUzs)}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onSelectService(activePreset.serviceTarget)}
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              Записаться по сценарию ({activePreset.carName})
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[#0B0C0E] shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
              <RemotionPlayerClient
                inputProps={inputProps}
                autoPlay={!prefersReduced}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
