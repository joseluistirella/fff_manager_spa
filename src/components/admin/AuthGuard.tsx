"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { AUTH_STORAGE_KEY } from "@/lib/services/config";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isHydrated, logout } = useAuth();

  // Re-chequea localStorage en cada cambio de ruta.
  // Si la key AUTH desaparecio (logout en otra pestana, borrado manual,
  // sesion expirada y limpiada por otro flujo), forzamos logout + login.
  useEffect(() => {
    if (!isHydrated) return;
    const hasStoredAuth =
      typeof window !== "undefined" &&
      !!window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!hasStoredAuth) {
      if (isAuthenticated) logout();
      router.replace("/login");
      return;
    }
    if (!isAuthenticated) router.replace("/login");
  }, [pathname, isHydrated, isAuthenticated, logout, router]);

  if (!isHydrated || !isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-gray-500">
        Cargando...
      </div>
    );
  }

  return <>{children}</>;
}
