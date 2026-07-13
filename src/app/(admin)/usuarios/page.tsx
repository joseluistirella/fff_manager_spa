"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ListUsers,
  TIPO_DOCUMENTO_OPTIONS,
  TipoDocumento,
  USER_ADMIN_LEVEL_OPTIONS,
  User,
  UserAdminLevel,
  UserFilterInput,
  userService,
} from "@/lib/services/userService";

const PAGE_SIZE = 10;

type Filters = {
  apellido: string;
  nombre: string;
  tipo_documento: TipoDocumento | "";
  numero_documento: string;
  email: string;
  legajo: string;
  admin_level: UserAdminLevel | "";
};

const EMPTY_FILTERS: Filters = {
  apellido: "",
  nombre: "",
  tipo_documento: "",
  numero_documento: "",
  email: "",
  legajo: "",
  admin_level: "",
};

export default function UsuariosPage() {
  const router = useRouter();

  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<Filters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const [data, setData] = useState<ListUsers | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);

  const fetchPage = useCallback(async (f: Filters, pageToLoad: number) => {
    setLoading(true);
    setError(null);
    try {
      const body: UserFilterInput = {
        page: pageToLoad,
        count_per_page: PAGE_SIZE,
      };
      if (f.apellido.trim()) body.apellido = f.apellido.trim();
      if (f.nombre.trim()) body.nombre = f.nombre.trim();
      if (f.tipo_documento !== "") body.tipo_documento = f.tipo_documento;
      if (f.numero_documento.trim())
        body.numero_documento = f.numero_documento.trim();
      if (f.email.trim()) body.email = f.email.trim();
      if (f.legajo.trim()) body.legajo = f.legajo.trim();
      if (f.admin_level !== "") body.admin_level = f.admin_level;

      const result = await userService.filter(body);
      setData(result);
    } catch (err) {
      console.error("[usuarios] filter error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los usuarios.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPage(appliedFilters, page);
  }, [appliedFilters, page, fetchPage]);

  function onApplyFilters(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPage(1);
    setAppliedFilters(filters);
  }

  function onClearFilters() {
    setFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    setPage(1);
  }

  const totalPages = data?.total_pages ?? 1;
  const items: User[] = data?.users ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Usuarios</h1>
          <p className="text-sm text-gray-500">
            Administración de usuarios del sistema.
          </p>
        </div>
        <button
          onClick={() => router.push("/usuarios/nuevo")}
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Nuevo usuario
        </button>
      </div>

      <section className="rounded-lg border border-gray-200 bg-white">
        <button
          type="button"
          onClick={() => setPanelOpen((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-3 text-left"
        >
          <span className="text-sm font-medium text-gray-900">Filtros</span>
          <span className="text-sm text-gray-500">{panelOpen ? "▲" : "▼"}</span>
        </button>

        {panelOpen && (
          <form
            onSubmit={onApplyFilters}
            className="border-t border-gray-200 px-5 py-4"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Apellido
                </label>
                <input
                  type="text"
                  value={filters.apellido}
                  onChange={(e) =>
                    setFilters({ ...filters, apellido: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Nombre
                </label>
                <input
                  type="text"
                  value={filters.nombre}
                  onChange={(e) =>
                    setFilters({ ...filters, nombre: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  value={filters.email}
                  onChange={(e) =>
                    setFilters({ ...filters, email: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Tipo de documento
                </label>
                <select
                  value={filters.tipo_documento}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      tipo_documento: e.target.value as TipoDocumento | "",
                    })
                  }
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-gray-900"
                >
                  <option value="">Todos</option>
                  {TIPO_DOCUMENTO_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Nº de documento
                </label>
                <input
                  type="text"
                  value={filters.numero_documento}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      numero_documento: e.target.value,
                    })
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Nivel de admin
                </label>
                <select
                  value={filters.admin_level}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      admin_level:
                        e.target.value === ""
                          ? ""
                          : (Number(e.target.value) as UserAdminLevel),
                    })
                  }
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-gray-900"
                >
                  <option value="">Todos</option>
                  {USER_ADMIN_LEVEL_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Legajo
                </label>
                <input
                  type="text"
                  value={filters.legajo}
                  onChange={(e) =>
                    setFilters({ ...filters, legajo: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClearFilters}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                Limpiar
              </button>
              <button
                type="submit"
                className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
              >
                Aplicar
              </button>
            </div>
          </form>
        )}
      </section>

      {error && (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Apellido</th>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Documento</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Localidad</th>
                <th className="px-4 py-3">Provincia</th>
                <th className="px-4 py-3">Cargo</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-sm text-gray-500"
                  >
                    Cargando...
                  </td>
                </tr>
              )}
              {!loading &&
                items.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {u.last_name}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{u.first_name}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {u.document_type} {u.document_number}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{u.email ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-600">{u.town ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-600">{u.state ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {u.position ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() =>
                            router.push(`/usuarios/${u.id}/editar`)
                          }
                          className="rounded-md border border-gray-300 px-2 py-1 text-xs text-gray-700 hover:bg-gray-50"
                        >
                          Editar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              {!loading && items.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-sm text-gray-500"
                  >
                    No hay usuarios para mostrar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-600">
        <div>
          Página {data?.page ?? page} de {totalPages}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={loading || page <= 1}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Anterior
          </button>
          <button
            type="button"
            onClick={() => setPage((p) => p + 1)}
            disabled={loading || page >= totalPages}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
}
