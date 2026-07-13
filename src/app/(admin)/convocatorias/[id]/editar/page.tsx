"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CallForm, CallFormInitialValues } from "@/components/admin/CallForm";
import {
  GetCall,
  UpdateCallInput,
  callService,
} from "@/lib/services/callService";

export default function EditarConvocatoriaPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [initial, setInitial] = useState<CallFormInitialValues | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const call: GetCall = await callService.getOne(id);
        if (cancelled) return;
        setInitial({
          description: call.description,
          type: call.type,
          due_date: call.due_date,
          opening_date: call.opening_date,
          enable: call.enable,
          order: call.order,
          order_year: call.order_year,
          revisor_date_from: call.revisor_date_from,
          revisor_date_to: call.revisor_date_to,
          revisor_user_id: call.revisor_user_id,
        });
      } catch (err) {
        if (cancelled) return;
        console.error("[convocatorias] getOne error:", err);
        setLoadError(
          err instanceof Error
            ? err.message
            : "No se pudo cargar la convocatoria.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleUpdate(values: UpdateCallInput) {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await callService.update(id, values);
      router.push("/convocatorias");
    } catch (err) {
      console.error("[convocatorias] update error:", err);
      setSubmitError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar la convocatoria.",
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/convocatorias"
          className="text-sm text-gray-500 hover:text-gray-900"
        >
          ← Volver al listado
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-gray-900">
          Editar convocatoria
        </h1>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        {loading && <div className="text-sm text-gray-500">Cargando...</div>}
        {!loading && loadError && (
          <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {loadError}
          </div>
        )}
        {!loading && !loadError && initial && (
          <CallForm
            mode="edit"
            initialValues={initial}
            submitting={submitting}
            errorMessage={submitError}
            onSubmitUpdate={handleUpdate}
            onCancel={() => router.push("/convocatorias")}
          />
        )}
      </div>
    </div>
  );
}
