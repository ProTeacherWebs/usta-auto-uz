"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Приёмка и осмотр",
    detail:
      "Фиксируем жалобу, пробег и состояние кузова. Делаем базовый осмотр на подъёмнике или подключаем сканер.",
  },
  {
    step: "02",
    title: "Смета в сумах",
    detail:
      "Называем точную стоимость работ и запчастей в UZS до разборки. Ничего не делаем без вашего подтверждения.",
  },
  {
    step: "03",
    title: "Работа в боксе",
    detail:
      "Выполняем ремонт по регламенту. Если находим скрытый износ — присылаем фото или видео в Telegram.",
  },
  {
    step: "04",
    title: "Контроль и выдача",
    detail:
      "Проверяем моменты затяжки, сбрасываем ошибки и выдаём заказ-наряд с гарантией на выполненные работы.",
  },
];

export function ProcessSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !sectionRef.current) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from(".process-step-card", {
        y: 26,
        opacity: 0,
        duration: 0.55,
        stagger: 0.12,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
            Как проходит обслуживание автомобиля
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
            Четыре последовательных этапа от заезда на территорию до выдачи ключей.
          </p>
        </div>

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item) => (
            <li
              key={item.step}
              className="process-step-card flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
            >
              <div>
                <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                  Этап {item.step}
                </span>
                <h3 className="mt-2.5 font-display text-base font-semibold text-[var(--ink-primary)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
