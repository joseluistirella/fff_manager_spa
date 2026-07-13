"use client";

import { useAuth } from "@/lib/auth/AuthContext";

const STATS = [
  { label: "Convocatorias activas", value: "—" },
  { label: "Inscripciones pendientes", value: "—" },
  { label: "Usuarios", value: "—" },
];

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Hola, {user?.user_name ?? "—"}
        </h1>
        <p className="text-sm text-gray-500">
          Bienvenido al panel. Desde acá vas a poder gestionar las convocatorias
          y los usuarios del sistema.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {STATS.map((s) => (
          <div
            key={s.label}
            className="rounded-lg border border-gray-200 bg-white p-5"
          >
            <div className="text-sm text-gray-500">{s.label}</div>
            <div className="mt-2 text-3xl font-semibold text-gray-900">
              {s.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
