"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Pause, Play, Wrench } from "lucide-react";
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
        // Браузер может ограничить автоплей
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
      className="relative border-b border-[var(--border-subtle)] bg-[#0B0C0E] text-[var(--ink-primary)] lg:min-h-[130dvh]"
    >
      <div className="relative overflow-hidden lg:sticky lg:top-16 lg:flex lg:min-h-[calc(100dvh-4rem)] lg:items-center">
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
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0C0E]/96 via-[#0B0C0E]/82 to-[#0B0C0E]/65"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-16">
          <div className="lg:col-span-7">
            <LineRevealHeading
              text={settings.hero_title}
              className="font-display text-3xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl"
            />

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 max-w-[54ch] text-base leading-relaxed text-neutral-300 sm:text-lg"
            >
              {settings.hero_subtitle}
            </motion.p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#booking"
                className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98]"
              >
                Записаться
              </a>
              <a
                href="#services"
                className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg border border-[var(--border-strong)] bg-[#131519]/85 px-6 py-3 text-sm font-semibold text-white transition-all hover:border-white hover:bg-white hover:text-[#0B0C0E] active:scale-[0.98]"
              >
                Прайс в сумах
              </a>
            </div>
          </div>

          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Бланк ориентировочных цен"
            className="rounded-xl border border-[var(--border-strong)] bg-[#131519]/92 p-5 text-[var(--ink-primary)] backdrop-blur-md sm:p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
              <div className="flex items-center gap-2">
                <Wrench
                  className="h-4 w-4 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span className="font-display text-sm font-semibold text-white">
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
                      <p className="text-sm font-semibold text-white transition-colors group-hover:text-[var(--accent)]">
                        {service.title}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-[var(--ink-secondary)]">
                        {service.category} · {service.duration}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-sm font-semibold text-[var(--accent)]">
                      {formatUzs(service.priceUzs)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.aside>
        </div>

        <button
          type="button"
          onClick={toggleVideoPlayback}
          aria-label={
            isPaused
              ? "Воспроизвести фоновое видео"
              : "Поставить фоновое видео на паузу"
          }
          className="absolute bottom-4 left-4 z-20 inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-[#131519]/80 px-3 py-1.5 font-mono text-xs text-neutral-300 transition-colors hover:border-white/50 hover:text-white active:scale-[0.98]"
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
    </section>
  );
}
