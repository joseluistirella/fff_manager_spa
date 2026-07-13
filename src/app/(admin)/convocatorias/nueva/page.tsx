"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CallForm } from "@/components/admin/CallForm";
import { CreateCallInput, callService } from "@/lib/services/callService";

export default function NuevaConvocatoriaPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(values: CreateCallInput) {
    setSubmitting(true);
    setError(null);
    try {
      await callService.create(values);
      router.push("/convocatorias");
    } catch (err) {
      console.error("[convocatorias] create error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo crear la convocatoria.",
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
          Nueva convocatoria
        </h1>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <CallForm
          mode="create"
          submitting={submitting}
          errorMessage={error}
          onSubmitCreate={handleCreate}
          onCancel={() => router.push("/convocatorias")}
        />
      </div>
    </div>
  );
}
