"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  CALL_TYPE_OPTIONS,
  CallType,
  CreateCallInput,
  UpdateCallInput,
} from "@/lib/services/callService";
import { User, userService } from "@/lib/services/userService";
import { fileToBase64 } from "@/lib/utils/file";
import { DateInput } from "@/components/admin/DateInput";

export type CallFormInitialValues = {
  description?: string | null;
  type?: CallType | null;
  due_date?: string | null;
  opening_date?: string | null;
  enable?: number | null;
  order?: number | null;
  order_year?: number | null;
  revisor_date_from?: string | null;
  revisor_date_to?: string | null;
  revisor_user_id?: number | null;
};

type CallFormProps = {
  mode: "create" | "edit";
  initialValues?: CallFormInitialValues;
  submitting?: boolean;
  errorMessage?: string | null;
  onSubmitCreate?: (values: CreateCallInput) => Promise<void> | void;
  onSubmitUpdate?: (values: UpdateCallInput) => Promise<void> | void;
  onCancel: () => void;
};

function isoToDatetimeLocal(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    d.getFullYear() +
    "-" +
    pad(d.getMonth() + 1) +
    "-" +
    pad(d.getDate()) +
    "T" +
    pad(d.getHours()) +
    ":" +
    pad(d.getMinutes())
  );
}

function isoToDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Para "desde": principio del dia local (00:00:00).
function dateToIsoStartOfDay(value: string): string {
  if (!value) return "";
  const d = new Date(value + "T00:00:00");
  if (isNaN(d.getTime())) return "";
  return d.toISOString();
}

// Para "hasta": fin del dia local (23:59:59.999).
function dateToIsoEndOfDay(value: string): string {
  if (!value) return "";
  const d = new Date(value + "T23:59:59.999");
  if (isNaN(d.getTime())) return "";
  return d.toISOString();
}

function datetimeLocalToIso(value: string): string {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";
  return d.toISOString();
}

export function CallForm({
  mode,
  initialValues,
  submitting,
  errorMessage,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
}: CallFormProps) {
  const [description, setDescription] = useState(
    initialValues?.description ?? "",
  );
  const [type, setType] = useState<CallType | "">(initialValues?.type ?? "");
  const [dueDate, setDueDate] = useState(
    isoToDatetimeLocal(initialValues?.due_date),
  );
  const [openingDate, setOpeningDate] = useState(
    isoToDatetimeLocal(initialValues?.opening_date),
  );
  const [enable, setEnable] = useState<number>(
    initialValues?.enable == null ? 1 : initialValues.enable,
  );
  const [order, setOrder] = useState<string>(
    initialValues?.order == null ? "" : String(initialValues.order),
  );
  const [orderYear, setOrderYear] = useState<string>(
    initialValues?.order_year == null
      ? String(new Date().getFullYear())
      : String(initialValues.order_year),
  );

  const [termsFile, setTermsFile] = useState<File | null>(null);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const [revisorDateFrom, setRevisorDateFrom] = useState(
    isoToDate(initialValues?.revisor_date_from),
  );
  const [revisorDateTo, setRevisorDateTo] = useState(
    isoToDate(initialValues?.revisor_date_to),
  );
  const [revisorUserId, setRevisorUserId] = useState<string>(() => {
    const v = initialValues?.revisor_user_id;
    // == null cubre undefined Y null (que es lo que devuelve el API
    // cuando no hay revisor asignado).
    return v == null ? "" : String(v);
  });

  const [revisors, setRevisors] = useState<User[]>([]);
  const [revisorsLoading, setRevisorsLoading] = useState(false);
  const [revisorsError, setRevisorsError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setRevisorsLoading(true);
      setRevisorsError(null);
      try {
        const list = await userService.listRevisors();
        if (!cancelled) setRevisors(list);
      } catch (err) {
        if (cancelled) return;
        console.error("[CallForm] listRevisors error:", err);
        setRevisorsError(
          err instanceof Error
            ? err.message
            : "No se pudo cargar la lista de revisores.",
        );
      } finally {
        if (!cancelled) setRevisorsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLocalError(null);

    const fromSet = revisorDateFrom !== "";
    const toSet = revisorDateTo !== "";
    if (fromSet !== toSet) {
      setLocalError("Indicá ambas fechas de revisión (desde y hasta).");
      return;
    }
    if (fromSet && toSet && revisorDateTo < revisorDateFrom) {
      setLocalError("La fecha hasta debe ser mayor o igual a la fecha desde.");
      return;
    }
    if ((fromSet || toSet) && revisorUserId === "") {
      setLocalError("Si indicás un período de revisión, tenés que seleccionar un revisor.");
      return;
    }

    if (mode === "create") {
      if (type === "") {
        setLocalError("Seleccioná un tipo.");
        return;
      }
      if (!termsFile) {
        setLocalError("Subí el PDF de términos y condiciones.");
        return;
      }
      if (!posterFile) {
        setLocalError("Subí el PDF del afiche.");
        return;
      }
      const [termsB64, posterB64] = await Promise.all([
        fileToBase64(termsFile),
        fileToBase64(posterFile),
      ]);
      const payload: CreateCallInput = {
        description: description.trim(),
        type,
        due_date: datetimeLocalToIso(dueDate),
        opening_date: datetimeLocalToIso(openingDate),
        enable,
        order: Number(order),
        order_year: Number(orderYear),
        terms_conditions_pdf_content: termsB64,
        poster_pdf_content: posterB64,
      };
      if (revisorDateFrom)
        payload.revisor_date_from = dateToIsoStartOfDay(revisorDateFrom);
      if (revisorDateTo)
        payload.revisor_date_to = dateToIsoEndOfDay(revisorDateTo);
      if (revisorUserId !== "")
        payload.revisor_user_id = Number(revisorUserId);
      await onSubmitCreate?.(payload);
      return;
    }

    const payload: UpdateCallInput = {
      description: description.trim(),
      type: type === "" ? undefined : type,
      due_date: dueDate ? datetimeLocalToIso(dueDate) : undefined,
      opening_date: openingDate ? datetimeLocalToIso(openingDate) : undefined,
      enable,
      order: order === "" ? undefined : Number(order),
      order_year: orderYear === "" ? undefined : Number(orderYear),
      // En edicion, si los campos quedan vacios mandamos null explicito
      // para que el back los borre. undefined no servia (JSON.stringify lo
      // omite y el PATCH no tocaba nada).
      revisor_date_from: revisorDateFrom
        ? dateToIsoStartOfDay(revisorDateFrom)
        : null,
      revisor_date_to: revisorDateTo
        ? dateToIsoEndOfDay(revisorDateTo)
        : null,
      revisor_user_id:
        revisorUserId === "" ? null : Number(revisorUserId),
    };
    if (termsFile) {
      payload.terms_conditions_pdf_content = await fileToBase64(termsFile);
    }
    if (posterFile) {
      payload.poster_pdf_content = await fileToBase64(posterFile);
    }
    await onSubmitUpdate?.(payload);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Nombre / descripción <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Tipo <span className="text-red-600">*</span>
          </label>
          <select
            value={type}
            onChange={(e) =>
              setType(e.target.value === "" ? "" : (Number(e.target.value) as CallType))
            }
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-gray-900"
            required
          >
            <option value="">Seleccionar...</option>
            {CALL_TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Habilitada <span className="text-red-600">*</span>
          </label>
          <select
            value={enable}
            onChange={(e) => setEnable(Number(e.target.value))}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-gray-900"
            required
          >
            <option value={1}>Sí</option>
            <option value={0}>No</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Fecha de vigencia <span className="text-red-600">*</span>
          </label>
          <input
            type="datetime-local"
            value={openingDate}
            onChange={(e) => setOpeningDate(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Fecha de cierre <span className="text-red-600">*</span>
          </label>
          <input
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Número de orden <span className="text-red-600">*</span>
          </label>
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
            required
            min={0}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Año <span className="text-red-600">*</span>
          </label>
          <input
            type="number"
            value={orderYear}
            onChange={(e) => setOrderYear(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
            required
            min={2000}
            max={2100}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            PDF Términos y condiciones{" "}
            {mode === "create" ? (
              <span className="text-red-600">*</span>
            ) : (
              <span className="text-gray-400">(opcional)</span>
            )}
          </label>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setTermsFile(e.target.files?.[0] ?? null)}
            className="w-full text-sm"
            required={mode === "create"}
          />
          {mode === "edit" && (
            <p className="mt-1 text-xs text-gray-500">
              Subí un archivo nuevo solo si querés reemplazar el actual.
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            PDF Afiche{" "}
            {mode === "create" ? (
              <span className="text-red-600">*</span>
            ) : (
              <span className="text-gray-400">(opcional)</span>
            )}
          </label>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setPosterFile(e.target.files?.[0] ?? null)}
            className="w-full text-sm"
            required={mode === "create"}
          />
          {mode === "edit" && (
            <p className="mt-1 text-xs text-gray-500">
              Subí un archivo nuevo solo si querés reemplazar el actual.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-md border border-gray-200 p-4">
        <h2 className="mb-1 text-sm font-semibold text-gray-900">Revisión</h2>
        <p className="mb-3 text-xs text-gray-500">
          Ventana en la que el revisor puede ver los proyectos. Todos los
          campos son opcionales.
        </p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Fecha desde
            </label>
            <DateInput
              value={revisorDateFrom}
              onChange={setRevisorDateFrom}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Fecha hasta
            </label>
            <DateInput
              value={revisorDateTo}
              onChange={setRevisorDateTo}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Revisor
            </label>
            <select
              value={revisorUserId}
              onChange={(e) => setRevisorUserId(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-gray-900"
              disabled={revisorsLoading}
            >
              <option value="">
                {revisorsLoading ? "Cargando..." : "Sin asignar"}
              </option>
              {revisors.map((u) => {
                const fullName = [u.last_name, u.first_name]
                  .filter(Boolean)
                  .join(", ");
                const label = u.email
                  ? `${fullName} — ${u.email}`
                  : fullName || u.id;
                return (
                  <option key={u.id} value={u.id}>
                    {label}
                  </option>
                );
              })}
            </select>
            {revisorsError && (
              <p className="mt-1 text-xs text-red-600">{revisorsError}</p>
            )}
          </div>
        </div>
      </div>

      {(localError || errorMessage) && (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {localError ?? errorMessage}
        </div>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
        >
          {submitting ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </form>
  );
}
