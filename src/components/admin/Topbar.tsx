"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";

export function Topbar() {
  const router = useRouter();
  const { user, logout } = useAuth();

  function onLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <header className="flex h-14 items-center justify-between border-b border-gray-200 bg-white px-6">
      <div className="text-sm text-gray-500">Panel de administración</div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-700">{user?.user_name ?? ""}</span>
        <button
          onClick={onLogout}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}
