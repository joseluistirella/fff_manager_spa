"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  STATIC_CONTENT_FIELDS,
  StaticContentKey,
  UpdateStaticContentInput,
  resourceService,
} from "@/lib/services/resourceService";
import { BASE_URL } from "@/lib/services/config";
import { fileToBase64 } from "@/lib/utils/file";

type FilesState = Partial<Record<StaticContentKey, File>>;

export default function ContenidoPage() {
  const [files, setFiles] = useState<FilesState>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const hasAtLeastOne = useMemo(
    () => Object.values(files).some((f) => !!f),
    [files],
  );

  function setFile(key: StaticContentKey, file: File | null) {
    setFiles((prev) => {
      const next = { ...prev };
      if (file) next[key] = file;
      else delete next[key];
      return next;
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!hasAtLeastOne) return;
    // Capturamos el form ANTES de los await; despues e.currentTarget es null
    // porque React reusa el synthetic event.
    const form = e.currentTarget;
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const payload: UpdateStaticContentInput = {};
      await Promise.all(
        STATIC_CONTENT_FIELDS.map(async ({ key }) => {
          const file = files[key];
          if (file) payload[key] = await fileToBase64(file);
        }),
      );
      await resourceService.updateStaticContent(payload);
      setFiles({});
      form.reset();
      setSuccess("Archivos actualizados correctamente.");
    } catch (err) {
      console.error("[contenido] update error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron actualizar los archivos.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Agrupa los campos por "group" preservando el orden de STATIC_CONTENT_FIELDS.
  const groups = useMemo(() => {
    const acc: { group: string; fields: typeof STATIC_CONTENT_FIELDS }[] = [];
    for (const field of STATIC_CONTENT_FIELDS) {
      const last = acc[acc.length - 1];
      if (last && last.group === field.group) {
        last.fields.push(field);
      } else {
        acc.push({ group: field.group, fields: [field] });
      }
    }
    return acc;
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Contenido</h1>
        <p className="text-sm text-gray-500">
          Actualizá los archivos estáticos del sitio. Subí solo los que querés
          reemplazar — los campos en blanco no modifican el archivo actual.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-5 rounded-lg border border-gray-200 bg-white p-6"
      >
        {groups.map((g) => (
          <section
            key={g.group}
            className="rounded-md border border-gray-200 p-4"
          >
            <h2 className="mb-3 text-sm font-semibold text-gray-900">
              {g.group}
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {g.fields.map((f) => {
                const currentUrl = BASE_URL ? `${BASE_URL}/${f.resourcePath}` : "";
                return (
                  <div key={f.key}>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      {f.label}{" "}
                      <span className="text-gray-400">(opcional)</span>
                    </label>
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) =>
                        setFile(f.key, e.target.files?.[0] ?? null)
                      }
                      className="w-full text-sm"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      Archivo actual:{" "}
                      {currentUrl ? (
                        <a
                          href={currentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-gray-700 underline hover:text-gray-900"
                        >
                          {f.resourcePath}
                        </a>
                      ) : (
                        <span className="font-mono">{f.resourcePath}</span>
                      )}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {error && (
          <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
            {success}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!hasAtLeastOne || submitting}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {submitting ? "Actualizando..." : "Actualizar archivos"}
          </button>
        </div>
      </form>
    </div>
  );
}
