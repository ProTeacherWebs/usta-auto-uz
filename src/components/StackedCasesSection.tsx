"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { formatUzs } from "@/lib/format";

interface StackedCasesSectionProps {
  onSelectService: (serviceTitle: string) => void;
}

const DIRECTION_CARDS = [
  {
    id: "to",
    index: "01",
    title: "Регламентное ТО под пробег",
    serviceTarget: "Замена моторного масла и фильтра",
    priceUzs: 280000,
    duration: "40–60 мин",
    summary:
      "Замена масла, фильтров и технических жидкостей с контролем узлов по чек-листу из 24 пунктов.",
    details: "Подбор допусков под Chevrolet, Kia, Hyundai, BYD и Toyota.",
    surface: "#FFFFFF",
    textClass: "text-[#141517]",
    mutedClass: "text-[#4B5159]",
    borderClass: "border-[#D5D0C5]",
  },
  {
    id: "diag",
    index: "02",
    title: "Компьютерная диагностика систем",
    serviceTarget: "Компьютерная диагностика OBD-II",
    priceUzs: 180000,
    duration: "30 мин",
    summary:
      "Чтение всех электронных блоков, проверка топливных коррекций, катушек, датчиков и АКПП.",
    details: "Выдаём конкретный лист неисправностей без навязывания лишних замен.",
    surface: "#EAE7DF",
    textClass: "text-[#141517]",
    mutedClass: "text-[#4B5159]",
    borderClass: "border-[#C7C1B4]",
  },
  {
    id: "chassis",
    index: "03",
    title: "Ходовая часть и 3D развал-схождение",
    serviceTarget: "Развал-схождение на 3D-стенде",
    priceUzs: 220000,
    duration: "45–90 мин",
    summary:
      "Устранение стуков, замена сайлентблоков, шаровых, амортизаторов и точная геометрия колёс.",
    details: "Распечатка углов установки колёс до и после регулировки.",
    surface: "#FFFFFF",
    textClass: "text-[#141517]",
    mutedClass: "text-[#4B5159]",
    borderClass: "border-[#D5D0C5]",
  },
  {
    id: "engine",
    index: "04",
    title: "Привод ГРМ и узел двигателя",
    serviceTarget: "Замена комплекта ремня ГРМ",
    priceUzs: 950000,
    duration: "3.5 часа",
    summary:
      "Плановая замена ремня и роликов ГРМ, водяной помпы и сальников строго по меткам производителя.",
    details: "Гарантийный талон на выполненные работы — 6 месяцев.",
    surface: "#141517",
    textClass: "text-white",
    mutedClass: "text-neutral-300",
    borderClass: "border-neutral-700",
  },
];

export function StackedCasesSection({
  onSelectService,
}: StackedCasesSectionProps) {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!rootRef.current) return;

    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 768px)",
      },
      (context) => {
        const { motion, desktop } = context.conditions as {
          motion: boolean;
          desktop: boolean;
        };
        if (!motion || !desktop) return;

        const cards = gsap.utils.toArray<HTMLElement>(".stack-card-item");
        const last = cards[cards.length - 1];
        if (!last || cards.length < 2) return;

        cards.forEach((card, i) => {
          if (i === cards.length - 1) return;
          const depth = cards.length - 1 - i;
          const inner = card.querySelector(".stack-card-inner");
          const shade = card.querySelector(".stack-card-shade");
          if (!inner || !shade) return;

          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: cards[i + 1],
                start: "top bottom",
                endTrigger: last,
                end: () => `top ${parseFloat(getComputedStyle(last).top)}px`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            })
            .to(inner, { scale: 1 - depth * 0.035 }, 0)
            .to(shade, { opacity: Math.min(0.1 * depth, 0.35) }, 0);
        });

        ScrollTrigger.refresh();
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      aria-label="Ключевые направления сервиса"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
            Четыре профильных поста цеха
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
            Каждый пост укомплектован профильным инструментом и отдельной сметой в сумах.
          </p>
        </div>

        <div className="mt-10 grid gap-6 pb-8 md:gap-10">
          {DIRECTION_CARDS.map((card, i) => (
            <article
              key={card.id}
              className="stack-card-item md:sticky"
              style={
                {
                  top: `calc(5.25rem + ${i * 1.25}rem)`,
                } as CSSProperties
              }
            >
              <div
                className={`stack-card-inner relative overflow-hidden rounded-xl border p-6 sm:p-8 ${card.borderClass} ${card.textClass}`}
                style={{
                  backgroundColor: card.surface,
                  transformOrigin: "50% 0%",
                }}
              >
                <div className="relative z-10 grid gap-6 md:grid-cols-12 md:items-center">
                  <div className="md:col-span-8">
                    <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                      Пост {card.index} · {card.duration}
                    </span>
                    <h3 className="mt-2 font-display text-xl font-bold tracking-tight sm:text-2xl">
                      {card.title}
                    </h3>
                    <p className={`mt-3 max-w-2xl text-sm leading-relaxed sm:text-base ${card.mutedClass}`}>
                      {card.summary}
                    </p>
                    <p className={`mt-2 text-xs ${card.mutedClass}`}>
                      {card.details}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-3 md:col-span-4 md:items-end">
                    <div className="font-mono text-xl font-semibold sm:text-2xl">
                      {formatUzs(card.priceUzs)}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectService(card.serviceTarget)}
                      className="min-h-10 rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
                    >
                      Записаться на пост
                    </button>
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="stack-card-shade pointer-events-none absolute inset-0 bg-black opacity-0"
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
