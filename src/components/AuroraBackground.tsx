import React, { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer, Bloom } from "@react-three/postprocessing";

const auroraVertexShader = `
  uniform float u_time;
  uniform float u_speed;
  varying vec2 vUv;
  varying float vDisplacement;

  vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

  float snoise(vec2 v){
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                     -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy) );
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
    + i.x + vec3(0.0, i1.x, 1.0 ) );
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m ;
    m = m*m ;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float t = u_time * u_speed;

    float n1 = snoise(vec2(pos.x * 0.012 + t * 0.18, pos.y * 0.025));
    float n2 = snoise(vec2(pos.x * 0.025 - t * 0.12, pos.y * 0.04));

    pos.z += n1 * 22.0 + n2 * 10.0;
    pos.y += sin(pos.x * 0.015 + t * 0.8) * 8.0 + n1 * 12.0;

    vDisplacement = n1;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const auroraFragmentShader = `
  uniform float u_time;
  uniform vec3 u_colorStart;
  uniform vec3 u_colorMid;
  uniform vec3 u_colorEnd;
  uniform float u_opacity;
  varying vec2 vUv;
  varying float vDisplacement;

  void main() {
    // Soft curtain edge falloff at top and bottom
    float verticalFade = sin(vUv.y * 3.14159265);
    verticalFade = pow(verticalFade, 1.4);

    // Color gradient interpolation along horizontal ribbon and noise displacement
    float mixFactor = vUv.x + vDisplacement * 0.22;
    mixFactor = clamp(mixFactor, 0.0, 1.0);

    vec3 color = mix(u_colorStart, u_colorMid, smoothstep(0.0, 0.5, mixFactor));
    color = mix(color, u_colorEnd, smoothstep(0.45, 1.0, mixFactor));

    // Vertical light rays / curtain streak effect
    float streaks = sin(vUv.x * 45.0 + u_time * 0.4) * 0.12 + 0.88;
    color *= streaks;

    float alpha = verticalFade * u_opacity;
    gl_FragColor = vec4(color, alpha);
  }
`;

interface RibbonProps {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  colorStart: string;
  colorMid: string;
  colorEnd: string;
  speed: number;
  opacity: number;
  reducedMotion: boolean;
}

function AuroraRibbon({
  position,
  rotation,
  scale,
  colorStart,
  colorMid,
  colorEnd,
  speed,
  opacity,
  reducedMotion,
}: RibbonProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      u_time: { value: 0 },
      u_speed: { value: speed },
      u_colorStart: { value: new THREE.Color(colorStart) },
      u_colorMid: { value: new THREE.Color(colorMid) },
      u_colorEnd: { value: new THREE.Color(colorEnd) },
      u_opacity: { value: opacity },
    }),
    [speed, colorStart, colorMid, colorEnd, opacity]
  );

  useFrame((state, delta) => {
    if (!reducedMotion && uniforms.u_time) {
      uniforms.u_time.value += delta;
    }
  });

  return (
    <mesh ref={meshRef} position={position} rotation={rotation} scale={scale}>
      <planeGeometry args={[280, 55, 48, 24]} />
      <shaderMaterial
        vertexShader={auroraVertexShader}
        fragmentShader={auroraFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// Sparse background stars for subtle night sky depth
function SparseStars({ isMobile }: { isMobile: boolean }) {
  const count = isMobile ? 300 : 700;

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const starColors = [
      new THREE.Color("#FFFFFF"),
      new THREE.Color("#C7D2FE"),
      new THREE.Color("#93C5FD"),
    ];

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 350;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 220;
      pos[i * 3 + 2] = -120 - Math.random() * 80;

      const c = starColors[Math.floor(Math.random() * starColors.length)];
      const b = 0.4 + Math.random() * 0.5;
      col[i * 3] = c.r * b;
      col[i * 3 + 1] = c.g * b;
      col[i * 3 + 2] = c.b * b;
    }

    return { positions: pos, colors: col };
  }, [count]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={2.2}
        vertexColors
        transparent
        opacity={0.65}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function AuroraScene({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!reducedMotion && groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.04) * 0.03;
    }
  });

  // Cosmic Palette Ribbon Configuration:
  // Purple (#6366F1), Violet (#8B5CF6), Teal (#06B6D4), Cyan (#00F5D4), Indigo (#4F46E5)
  const ribbons = useMemo(() => {
    if (isMobile) {
      return [
        {
          position: [0, 15, -45] as [number, number, number],
          rotation: [-0.25, 0.1, 0.08] as [number, number, number],
          scale: [1, 1, 1] as [number, number, number],
          colorStart: "#6366F1",
          colorMid: "#8B5CF6",
          colorEnd: "#06B6D4",
          speed: 0.22,
          opacity: 0.55,
        },
        {
          position: [15, -10, -75] as [number, number, number],
          rotation: [-0.15, -0.12, -0.05] as [number, number, number],
          scale: [1.2, 1.1, 1] as [number, number, number],
          colorStart: "#4F46E5",
          colorMid: "#06B6D4",
          colorEnd: "#8B5CF6",
          speed: 0.16,
          opacity: 0.45,
        },
      ];
    }

    return [
      // Primary Foreground Aurora Ribbon
      {
        position: [-10, 20, -40] as [number, number, number],
        rotation: [-0.28, 0.12, 0.06] as [number, number, number],
        scale: [1.1, 1, 1] as [number, number, number],
        colorStart: "#6366F1", // Indigo
        colorMid: "#8B5CF6",   // Violet
        colorEnd: "#06B6D4",   // Teal
        speed: 0.25,
        opacity: 0.58,
      },
      // Midground Cyan-Indigo Ribbon
      {
        position: [20, -5, -70] as [number, number, number],
        rotation: [-0.18, -0.15, -0.08] as [number, number, number],
        scale: [1.3, 1.25, 1] as [number, number, number],
        colorStart: "#06B6D4", // Teal
        colorMid: "#4F46E5",   // Royal Indigo
        colorEnd: "#8B5CF6",   // Violet
        speed: 0.18,
        opacity: 0.48,
      },
      // Deep Background Violet-Cyan Curtain
      {
        position: [-30, -25, -105] as [number, number, number],
        rotation: [-0.1, 0.08, 0.05] as [number, number, number],
        scale: [1.6, 1.4, 1] as [number, number, number],
        colorStart: "#8B5CF6", // Violet
        colorMid: "#6366F1",   // Indigo
        colorEnd: "#00F5D4",   // Bright Cyan
        speed: 0.14,
        opacity: 0.38,
      },
      // High Sky Soft Light Veil
      {
        position: [10, 35, -90] as [number, number, number],
        rotation: [-0.32, -0.05, 0.1] as [number, number, number],
        scale: [1.4, 1.15, 1] as [number, number, number],
        colorStart: "#4338CA", // Deep Indigo
        colorMid: "#06B6D4",   // Teal
        colorEnd: "#6366F1",   // Indigo
        speed: 0.2,
        opacity: 0.42,
      },
    ];
  }, [isMobile]);

  return (
    <group ref={groupRef}>
      <SparseStars isMobile={isMobile} />
      {ribbons.map((ribbon, idx) => (
        <AuroraRibbon key={idx} {...ribbon} reducedMotion={reducedMotion} />
      ))}
    </group>
  );
}

export default function AuroraBackground() {
  const [webglSupported] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      return !!gl;
    } catch {
      return false;
    }
  });

  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth < 640;
  });

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  if (!webglSupported) {
    return (
      <div className="fixed inset-0 pointer-events-none -z-10 bg-[#0B0E2A] select-none">
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, #0B0E2A 0%, #0D1036 45%, #06081B 100%)",
          }}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 bg-[#0B0E2A] select-none overflow-hidden">
      <Canvas
        camera={{ position: [0, 0, 75], fov: 55 }}
        dpr={[1, 2]}
        gl={{
          antialias: false,
          powerPreference: "high-performance",
          depth: false,
          stencil: false,
        }}
        style={{ width: "100%", height: "100%" }}
      >
        <AuroraScene isMobile={isMobile} reducedMotion={reducedMotion} />
        {!isMobile && !reducedMotion && (
          <EffectComposer disableNormalPass>
            <Bloom
              intensity={0.55}
              luminanceThreshold={0.18}
              luminanceSmoothing={0.85}
              mipmapBlur
            />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
