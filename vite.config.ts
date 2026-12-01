import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    host: "::",
    port: 8080,
  },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        // Keep shared bootstrap helpers out of optional 3D chunks.
        manualChunks(id) {
          const name = id.replace(/\\/g, "/");
          if (name.includes("vite/preload-helper") || name.includes("commonjsHelpers")) return "vendor-runtime";
          if (!name.includes("/node_modules/")) return;
          if (/\/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(name)) return "vendor-react";
          if (name.includes("/three/")) return "vendor-three";
          if (name.includes("/@react-three/rapier/") || name.includes("/@dimforge/")) return "vendor-rapier";
          if (name.includes("/@react-three/") || name.includes("/meshline/")) return "vendor-react-three";
          if (name.includes("/framer-motion/") || name.includes("/motion-dom/") || name.includes("/motion-utils/")) return "vendor-motion";
          if (name.includes("/gsap/")) return "vendor-gsap";
          if (name.includes("i18next")) return "vendor-i18n";
        },
      },
    },
  },
});
