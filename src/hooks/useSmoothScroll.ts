import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { usePerformanceTier } from "@/context/PerformanceContext";
import useMobileLayout from "./useMobileLayout";

export function useSmoothScroll() {
  const tier = usePerformanceTier();
  const mobileLayout = useMobileLayout();

  useEffect(() => {
    // 1. Check prefers-reduced-motion
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    // 2. On low-performance tier or mobile screens / touch pointers, keep native smooth scroll to prevent GPU jank
    const isMobile = mobileLayout || window.matchMedia("(pointer: coarse)").matches;
    if (tier === "low" || isMobile) return;

    // 3. Initialize Lenis momentum smooth scroll on desktop
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Smooth power4.out easing curve
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    });

    function update(time: number) {
      lenis.raf(time * 1000);
    }

    gsap.ticker.add(update);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).__LENIS__ = lenis;

    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (window as any).__LENIS__;
    };
  }, [tier, mobileLayout]);
}

export default useSmoothScroll;
