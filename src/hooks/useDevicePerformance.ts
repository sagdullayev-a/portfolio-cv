import { useMemo } from "react";

export type PerformanceTier = "low" | "medium" | "high";

function detectDeviceTier(): PerformanceTier {
  if (typeof window === "undefined") return "high";

  let points = 0;

  // 1. Reduced Motion Preference -> Automatic low tier bias
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return "low";

  // 2. Hardware Concurrency (CPU cores)
  const cores = navigator.hardwareConcurrency || 4;
  if (cores < 4) {
    points += 2;
  } else if (cores < 8) {
    points += 1;
  }

  // 3. Device Memory (RAM in GB)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const memory = (navigator as any).deviceMemory || 4;
  if (memory < 4) {
    points += 2;
  } else if (memory < 8) {
    points += 1;
  }

  // 4. Mobile Screen Width (<768px)
  const isMobile = window.innerWidth < 768;
  if (isMobile) {
    points += 1;
  }

  // 5. WebGL Renderer Detection (Identify low-end GPUs)
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (gl) {
      const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
      if (debugInfo) {
        const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || "";
        const lowEndGpuRegex = /mali|adreno\s*(3|4|50)|intel\s*hd|powervr|swiftshader|llvmpipe/i;
        if (lowEndGpuRegex.test(renderer)) {
          points += 3;
        }
      }
    } else {
      return "low";
    }
  } catch {
    // If WebGL fails, fallback to low
  }

  if (isMobile || points >= 2) return "low";
  if (points >= 1) return "medium";
  return "high";
}

export function useDevicePerformance(): PerformanceTier {
  return useMemo(() => detectDeviceTier(), []);
}

export default useDevicePerformance;
