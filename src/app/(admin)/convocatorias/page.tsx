"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CALL_TYPE_LABEL,
  CALL_TYPE_OPTIONS,
  CallFilterInput,
  CallType,
  FilterCall,
  ListCalls,
  Order,
  callService,
} from "@/lib/services/callService";

const PAGE_SIZE = 10;

function formatDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

type Filters = {
  description: string;
  type: CallType | "";
  order_year: string;
  due_date_order: Order;
};

const EMPTY_FILTERS: Filters = {
  description: "",
  type: "",
  order_year: "",
  due_date_order: "ASC",
};

export default function ConvocatoriasPage() {
  const router = useRouter();

  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<Filters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const [data, setData] = useState<ListCalls | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);

  const fetchPage = useCallback(
    async (f: Filters, pageToLoad: number) => {
      setLoading(true);
      setError(null);
      try {
        const body: CallFilterInput = {
          page: pageToLoad,
          count_per_page: PAGE_SIZE,
          due_date_order: f.due_date_order,
        };
        if (f.description.trim()) body.description = f.description.trim();
        if (f.type !== "") body.type = f.type;
        if (f.order_year.trim()) body.order_year = Number(f.order_year);

        const result = await callService.filter(body);
        setData(result);
      } catch (err) {
        console.error("[convocatorias] filter error:", err);
        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar las convocatorias.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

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
  const items: FilterCall[] = data?.calls ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Convocatorias</h1>
          <p className="text-sm text-gray-500">
            Listado de convocatorias para inscripción a proyectos.
          </p>
        </div>
        <button
          onClick={() => router.push("/convocatorias/nueva")}
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Nueva convocatoria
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
            <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Descripción
                </label>
                <input
                  type="text"
                  value={filters.description}
                  onChange={(e) =>
                    setFilters({ ...filters, description: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
                  placeholder="Nombre o descripción"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Tipo
                </label>
                <select
                  value={filters.type}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      type:
                        e.target.value === ""
                          ? ""
                          : (Number(e.target.value) as CallType),
                    })
                  }
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-gray-900"
                >
                  <option value="">Todos</option>
                  {CALL_TYPE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Año
                </label>
                <input
                  type="number"
                  value={filters.order_year}
                  onChange={(e) =>
                    setFilters({ ...filters, order_year: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
                  placeholder="ej. 2026"
                  min={2000}
                  max={2100}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Orden por fecha de cierre
                </label>
                <select
                  value={filters.due_date_order}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      due_date_order: e.target.value as Order,
                    })
                  }
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-gray-900"
                >
                  <option value="ASC">Ascendente</option>
                  <option value="DESC">Descendente</option>
                </select>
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
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Descripción</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Vigencia</th>
                <th className="px-4 py-3">Cierre</th>
                <th className="px-4 py-3">Orden</th>
                <th className="px-4 py-3">Año</th>
                <th className="px-4 py-3">Habilitada</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-8 text-center text-sm text-gray-500"
                  >
                    Cargando...
                  </td>
                </tr>
              )}
              {!loading &&
                items.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">
                      {c.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {c.description}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {CALL_TYPE_LABEL[c.type] ?? c.type}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {formatDate(c.opening_date)}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {formatDate(c.due_date)}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{c.order ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {c.order_year ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          "rounded-full px-2 py-0.5 text-xs font-medium " +
                          (c.enable === 1
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600")
                        }
                      >
                        {c.enable === 1 ? "Sí" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {c.status_code ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() =>
                            router.push(`/convocatorias/${c.id}/editar`)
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
                    colSpan={10}
                    className="px-4 py-8 text-center text-sm text-gray-500"
                  >
                    No hay convocatorias para mostrar.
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
