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
      // Luminous Cosmic palette — deep visible indigo sky, airy violet cloud mass, and bright near-white highlights
      backgroundColor:  0x141030, // deep indigo base
      skyColor:         0x322769, // deep-but-visible indigo sky (vibrant presence)
      cloudColor:       0xab9df0, // luminous, bright violet cloud mass (high clarity)
      cloudShadowColor: 0x2e2260, // distinct dark violet shadow for 3D depth
      sunColor:         0xe8deff, // brilliant near-white lavender sun highlight
      sunGlareColor:    0xf4edff, // luminous near-white rim glare ring
      sunlightColor:    0xd4c6ff, // bright lavender-violet sunlight wash on cloud edges

      speed:            1.0,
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
        backgroundColor: "#141030",
      }}
      aria-hidden="true"
    />
  );
}
