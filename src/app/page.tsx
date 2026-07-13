"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";

export default function RootRedirect() {
  const router = useRouter();
  const { isAuthenticated, isHydrated } = useAuth();

  useEffect(() => {
    if (!isHydrated) return;
    router.replace(isAuthenticated ? "/home" : "/login");
  }, [isAuthenticated, isHydrated, router]);

  return (
    <div className="flex h-screen items-center justify-center text-sm text-gray-500">
      Cargando...
    </div>
  );
}
