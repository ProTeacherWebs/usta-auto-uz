"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";

interface LineRevealHeadingProps {
  text: string;
  className?: string;
}

/**
 * Разбивает длинный заголовок на визуальные фразы (по 2-3 слова),
 * сохраняя единый доступный текст в aria-label для скринридеров.
 */
function splitIntoVisualLines(text: string): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length <= 3) return [text];

  const lines: string[] = [];
  const wordsPerLine = words.length > 7 ? 3 : 2;
  for (let i = 0; i < words.length; i += wordsPerLine) {
    lines.push(words.slice(i, i + wordsPerLine).join(" "));
  }
  return lines;
}

export function LineRevealHeading({
  text,
  className = "",
}: LineRevealHeadingProps) {
  const prefersReduced = useReducedMotion();
  const lines = useMemo(() => splitIntoVisualLines(text), [text]);

  if (prefersReduced) {
    return <h1 className={className}>{text}</h1>;
  }

  return (
    <h1 aria-label={text} className={className}>
      {lines.map((line, index) => (
        <span key={`${line}-${index}`} className="block overflow-hidden" aria-hidden="true">
          <motion.span
            className="block"
            initial={{ y: "105%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{
              duration: 0.65,
              delay: index * 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}
