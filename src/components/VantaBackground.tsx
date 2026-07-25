/**
 * VantaBackground — full-screen Vanta.js CLOUDS animated backdrop.
 *
 * Renders persistently behind all page content (position: fixed; inset: 0; z-index: -1).
 * Colors are precisely matched to the site's dark Cosmic CSS token palette:
 *
 *   --lg-bg-end:       #06081B  → 0x06081B  (deepest black-navy)
 *   --lg-bg-start:     #0B0E2A  → 0x0B0E2A  (deep navy)
 *   --lg-bg-mid:       #0D1036  → 0x0D1036  (dark indigo-navy)
 *   --lg-accent-start: #6366F1  → 0x6366F1  (indigo)
 *   --lg-accent-end:   #8B5CF6  → 0x8B5CF6  (violet)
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
      scale: 1.5,
      scaleMobile: 2.0,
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

  // Control pause/resume when isPaused changes
  useEffect(() => {
    const vanta = effectRef.current;
    if (!vanta) return;

    if (isPaused) {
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
  }, [isPaused]);

  if (tier === "low") {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: -1,
          pointerEvents: "none",
          background: "linear-gradient(180deg, #0B0E2A 0%, #0D1036 40%, #06081B 100%)",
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
