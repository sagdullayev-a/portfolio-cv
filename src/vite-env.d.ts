/// <reference types="vite/client" />

declare module "html2pdf.js";
// Vanta.js CLOUDS effect — no official TypeScript types, declared manually
// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare module "vanta/dist/vanta.clouds.min" {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CLOUDS: (opts: Record<string, any>) => { destroy: () => void; [k: string]: any };
  export default CLOUDS;
}
declare module "vanta/dist/vanta.clouds2.min" {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CLOUDS2: (opts: Record<string, any>) => { destroy: () => void; [k: string]: any };
  export default CLOUDS2;
}


interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_CONTACT_API_URL?: string;
  readonly VITE_CHAT_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
