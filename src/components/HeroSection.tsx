"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Pause, Play } from "lucide-react";
import type { SiteSettingsMap } from "@/lib/default-data";
import { gsap } from "@/lib/gsap";
import { LineRevealHeading } from "./LineRevealHeading";

interface HeroSectionProps {
  settings: SiteSettingsMap;
}

export function HeroSection({ settings }: HeroSectionProps) {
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
            scale: 1.14,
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
      className="relative border-b border-[var(--border-subtle)] bg-[#0B0C0E] text-[var(--ink-primary)] lg:min-h-[128dvh]"
    >
      <div className="relative flex min-h-[calc(100dvh-4rem)] items-center overflow-hidden lg:sticky lg:top-16">
        <video
          ref={videoRef}
          src="/videos/hero-autoservice.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-65 will-change-transform"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0C0E]/90 via-[#0B0C0E]/55 to-[#0B0C0E]/20"
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
          <div className="max-w-2xl">
            <LineRevealHeading
              text={settings.hero_title}
              className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
            />

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-[46ch] text-base leading-relaxed text-neutral-200 sm:text-lg"
            >
              {settings.hero_subtitle}
            </motion.p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href="#booking"
                className="inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-lg bg-[var(--accent)] px-7 py-3 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98]"
              >
                Записаться
              </a>
              <a
                href="#services"
                className="inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-lg border border-white/30 bg-[#0B0C0E]/55 px-7 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:border-white hover:bg-white hover:text-[#0B0C0E] active:scale-[0.98]"
              >
                Прайс в сумах
              </a>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleVideoPlayback}
          aria-label={
            isPaused
              ? "Воспроизвести фоновое видео"
              : "Поставить фоновое видео на паузу"
          }
          className="absolute bottom-5 left-5 z-20 inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/20 bg-[#0B0C0E]/70 px-3 py-1.5 font-mono text-xs text-neutral-300 backdrop-blur-sm transition-colors hover:border-white/50 hover:text-white active:scale-[0.98]"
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
