"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Clock, MapPin, Pause, Play, Wrench } from "lucide-react";
import type { ServiceItem, SiteSettingsMap } from "@/lib/default-data";
import { formatUzs } from "@/lib/format";
import { gsap } from "@/lib/gsap";
import { LineRevealHeading } from "./LineRevealHeading";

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
  const outerRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      videoEl.pause();
      return;
    }

    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Браузер может ограничить автоплей в режиме экономии энергии
      });
    }
  }, []);

  useEffect(() => {
    if (!outerRef.current || !videoRef.current) return;

    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 1024px)",
      },
      (context) => {
        const { motion, desktop } = context.conditions as {
          motion: boolean;
          desktop: boolean;
        };
        if (!motion || !desktop || !videoRef.current || !outerRef.current) return;

        gsap.fromTo(
          videoRef.current,
          { scale: 1 },
          {
            scale: 1.15,
            ease: "none",
            scrollTrigger: {
              trigger: outerRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
            },
          }
        );
      }
    );

    return () => mm.revert();
  }, []);

  function toggleVideoPlayback() {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (videoEl.paused) {
      void videoEl.play();
      setIsPaused(false);
    } else {
      videoEl.pause();
      setIsPaused(true);
    }
  }

  return (
    <section
      ref={outerRef}
      className="relative border-b border-[var(--border-subtle)] bg-[#141517] text-white lg:min-h-[135svh]"
    >
      <div className="relative overflow-hidden lg:sticky lg:top-0 lg:flex lg:min-h-[92svh] lg:items-center">
        <video
          ref={videoRef}
          src="/videos/hero-autoservice.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-50 will-change-transform"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#141517]/95 via-[#141517]/80 to-[#141517]/65"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-start lg:gap-12 lg:py-16">
          <div className="lg:col-span-7">
            <LineRevealHeading
              text={settings.hero_title}
              className="font-display text-3xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl"
            />

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-200 sm:text-lg"
            >
              {settings.hero_subtitle}
            </motion.p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#booking"
                className="inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                Записаться на подъёмник
              </a>
              <a
                href="#services"
                className="inline-flex min-h-11 items-center justify-center rounded-md border border-white/40 bg-[#141517]/60 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white hover:text-[#141517]"
              >
                Смотреть прайс в сумах
              </a>
              <button
                type="button"
                onClick={toggleVideoPlayback}
                aria-label={
                  isPaused
                    ? "Воспроизвести фоновое видео"
                    : "Поставить фоновое видео на паузу"
                }
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-white/25 bg-[#141517]/70 px-3.5 py-2.5 font-mono text-xs text-neutral-200 transition-colors hover:border-white/60 hover:text-white"
              >
                {isPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Видео</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Пауза</span>
                  </>
                )}
              </button>
            </div>

            <dl className="mt-10 grid gap-4 border-t border-white/15 pt-6 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-semibold text-white">
                    Адрес мастерской
                  </dt>
                  <dd className="mt-0.5 text-sm text-neutral-300">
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
                  <dt className="text-xs font-semibold text-white">
                    График работы
                  </dt>
                  <dd className="mt-0.5 font-mono text-xs leading-relaxed text-neutral-300 sm:text-sm">
                    {settings.work_hours}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Бланк ориентировочных цен"
            className="rounded-lg border border-neutral-800 bg-[var(--bg-elevated)] p-5 text-[var(--ink-primary)] shadow-[6px_6px_0px_0px_#D64015] sm:p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
              <div className="flex items-center gap-2">
                <Wrench
                  className="h-4 w-4 text-[var(--accent)]"
                  aria-hidden="true"
                />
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
      </div>
    </section>
  );
}
