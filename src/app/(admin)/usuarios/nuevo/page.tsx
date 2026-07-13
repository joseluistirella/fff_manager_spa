"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserForm } from "@/components/admin/UserForm";
import { CreateUserInput, userService } from "@/lib/services/userService";

export default function NuevoUsuarioPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(values: CreateUserInput) {
    setSubmitting(true);
    setError(null);
    try {
      await userService.create(values);
      router.push("/usuarios");
    } catch (err) {
      console.error("[usuarios] create error:", err);
      setError(
        err instanceof Error ? err.message : "No se pudo crear el usuario.",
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
          Nuevo usuario
        </h1>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <UserForm
          mode="create"
          submitting={submitting}
          errorMessage={error}
          onSubmitCreate={handleCreate}
          onCancel={() => router.push("/usuarios")}
        />
      </div>
    </div>
  );
}
