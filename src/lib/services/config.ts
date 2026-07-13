// IMPORTANTE: Next.js solo reemplaza process.env.NEXT_PUBLIC_* en el bundle
// cuando se accede LITERAL (p.ej. process.env.NEXT_PUBLIC_API_BASE_URL).
// Acceso dinamico (process.env[name]) NO es sustituido en el cliente.

const RAW_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
const RAW_APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "";

export const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");
export const APP_NAME = RAW_APP_NAME || "fff_manager_spa";

export const AUTH_STORAGE_KEY = "AUTH";

if (typeof window !== "undefined" && !BASE_URL) {
  console.warn(
    "[config] NEXT_PUBLIC_API_BASE_URL no esta definida. " +
      "Definila en .env.development / .env.production y reinicia el dev server.",
  );
}
