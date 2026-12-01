/**
 * VantaBackground — full-screen Vanta.js CLOUDS animated backdrop.
 *
 * Renders persistently behind all page content (position: fixed; inset: 0; z-index: -1).
 * Colors are precisely matched to the site's Sunset Sky CSS token palette:
 *
 *   --lg-bg-start:     #68B8D7  → 0x68B8D7  (light sky blue)
 *   --lg-bg-mid:       #8ECBE0  → 0x8ECBE0  (sky blue)
 *   --lg-bg-end:       #ADC1DE  → 0xADC1DE  (cloud blue-gray)
 *   --lg-accent-start: #0284C7  → 0x0284C7  (deep sky blue)
 *   --lg-accent-end:   #06B6D4  → 0x06B6D4  (cyan)
 *
 * No scroll-reactivity or camera manipulation is applied — this is the stable
 * base version. Scroll-reactivity can be layered in a separate step.
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import CLOUDS from "vanta/dist/vanta.clouds.min";
import { usePerformanceTier } from "@/context/PerformanceContext";

interface VantaBackgroundProps {
  isPaused?: boolean;
}

export default function VantaBackground({ isPaused = false }: VantaBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const effectRef = useRef<any>(null);
  const tier = usePerformanceTier();

  useEffect(() => {
    if (tier === "low") return;
    if (effectRef.current || !containerRef.current) return;

    const prevColorManagement = "ColorManagement" in THREE && THREE.ColorManagement ? THREE.ColorManagement.enabled : true;
    if ("ColorManagement" in THREE && THREE.ColorManagement) {
      THREE.ColorManagement.enabled = false;
    }

    effectRef.current = CLOUDS({
      el: containerRef.current,
      THREE,
      mouseControls: true,
      touchControls: true,
      gyroControls: false,
      minHeight: 200.0,
      minWidth: 200.0,
      scale: tier === "medium" ? 3.0 : 2.0,
      scaleMobile: 3.0,
      backgroundColor: 0xffffff,
      skyColor: 0x68b8d7,
      cloudColor: 0xadc1de,
      cloudShadowColor: 0x183550,
      sunColor: 0xff9919,
      sunGlareColor: 0xff6633,
      sunlightColor: 0xff9933,
      speed: 0.8,
    });

    if ("ColorManagement" in THREE && THREE.ColorManagement) {
      THREE.ColorManagement.enabled = prevColorManagement;
    }

    return () => {
      if (effectRef.current) {
        effectRef.current.destroy();
        effectRef.current = null;
      }
    };
  }, [tier]);

  // Control pause/resume when isPaused or page visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      const vanta = effectRef.current;
      if (!vanta) return;

      if (document.hidden || isPaused) {
        if (vanta.req) {
          window.cancelAnimationFrame(vanta.req);
          vanta.req = null;
        }
      } else {
        if (!vanta.req && typeof vanta.animationLoop === "function") {
          vanta.prevNow = performance.now();
          vanta.animationLoop();
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    handleVisibilityChange();

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isPaused]);

  if (tier === "low") {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: -1,
          pointerEvents: "none",
          background: "linear-gradient(180deg, var(--lg-bg-start) 0%, var(--lg-bg-mid) 50%, var(--lg-bg-end) 100%)",
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        pointerEvents: "none",
        backgroundColor: "#68b8d7",
      }}
      aria-hidden="true"
    />
  );
}
