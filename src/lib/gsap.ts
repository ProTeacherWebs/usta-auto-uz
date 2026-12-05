import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export const EASE = {
  out: "expo.out",
  inOut: "power3.inOut",
  scrub: "none",
} as const;

export const DUR = {
  fast: 0.35,
  base: 0.75,
  slow: 1.1,
} as const;

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger };
