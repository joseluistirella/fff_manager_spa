"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  UserForm,
  UserFormInitialValues,
} from "@/components/admin/UserForm";
import { UpdateUserInput, userService } from "@/lib/services/userService";

export default function EditarUsuarioPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [initial, setInitial] = useState<UserFormInitialValues | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const u = await userService.getOne(id);
        if (cancelled) return;
        setInitial(u);
      } catch (err) {
        if (cancelled) return;
        console.error("[usuarios] getOne error:", err);
        setLoadError(
          err instanceof Error
            ? err.message
            : "No se pudo cargar el usuario.",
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

  async function handleUpdate(values: UpdateUserInput) {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await userService.update(id, values);
      router.push("/usuarios");
    } catch (err) {
      console.error("[usuarios] update error:", err);
      setSubmitError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el usuario.",
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/usuarios"
          className="text-sm text-gray-500 hover:text-gray-900"
        >
          ← Volver al listado
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-gray-900">
          Editar usuario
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
          <UserForm
            mode="edit"
            initialValues={initial}
            submitting={submitting}
            errorMessage={submitError}
            onSubmitUpdate={handleUpdate}
            onCancel={() => router.push("/usuarios")}
          />
        )}
      </div>
    </div>
  );
}
