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

export default function VantaBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const effectRef = useRef<ReturnType<typeof CLOUDS> | null>(null);

  useEffect(() => {
    if (effectRef.current || !containerRef.current) return;

    effectRef.current = CLOUDS({
      el:            containerRef.current,
      THREE,
      mouseControls: true,
      touchControls: true,
      gyroControls:  false,
      minHeight:     200.0,
      minWidth:      200.0,
      // Colors precisely matched to --lg-* CSS tokens from styles.css:
      backgroundColor:  0x06081B, // --lg-bg-end      (deepest background)
      skyColor:         0x0b0e2a, // --lg-bg-start     (deep navy horizon)
      cloudColor:       0x1e1b52, // between bg-mid and accent — dark indigo cloud mass
      cloudShadowColor: 0x04040f, // very dark, near-black cloud shadows
      sunColor:         0x6366f1, // --lg-accent-start (indigo sun core)
      sunGlareColor:    0x8b5cf6, // --lg-accent-end   (violet glare ring)
      sunlightColor:    0x4f46e5, // slightly deeper indigo sunlight wash
      speed:            0.8,
    });

    return () => {
      if (effectRef.current) {
        effectRef.current.destroy();
        effectRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position:        "fixed",
        inset:           0,
        zIndex:          -1,
        pointerEvents:   "none",
        // Fallback shown before Vanta canvas mounts
        backgroundColor: "#06081B",
      }}
      aria-hidden="true"
    />
  );
}
