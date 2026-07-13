"use client";

import { FormEvent, useState } from "react";
import {
  CreateUserInput,
  TIPO_DOCUMENTO_OPTIONS,
  TipoDocumento,
  UpdateUserInput,
  User,
} from "@/lib/services/userService";

export type UserFormInitialValues = Partial<User>;

type UserFormProps = {
  mode: "create" | "edit";
  initialValues?: UserFormInitialValues;
  submitting?: boolean;
  errorMessage?: string | null;
  onSubmitCreate?: (values: CreateUserInput) => Promise<void> | void;
  onSubmitUpdate?: (values: UpdateUserInput) => Promise<void> | void;
  onCancel: () => void;
};

type State = {
  document_type: TipoDocumento | "";
  document_number: string;
  email: string;
  password: string;
  last_name: string;
  first_name: string;
  birthdate: string;
  address: string;
  zip_code: string;
  town: string;
  state: string;
  nationality: string;
  area_code_phone_contact: string;
  number_phone_contact: string;
  area_code_phone_contact_alt: string;
  number_phone_contact_alt: string;
  university_degree: string;
  university_issued: string;
  graduation_year: string;
  registry_number: string;
  workplace: string;
  position: string;
};

function buildInitialState(initial?: UserFormInitialValues): State {
  return {
    document_type: (initial?.document_type as TipoDocumento) ?? "",
    document_number: initial?.document_number ?? "",
    email: initial?.email ?? "",
    password: "",
    last_name: initial?.last_name ?? "",
    first_name: initial?.first_name ?? "",
    birthdate: initial?.birthdate ?? "",
    address: initial?.address ?? "",
    zip_code: initial?.zip_code ?? "",
    town: initial?.town ?? "",
    state: initial?.state ?? "",
    nationality: initial?.nationality ?? "",
    area_code_phone_contact: initial?.area_code_phone_contact ?? "",
    number_phone_contact: initial?.number_phone_contact ?? "",
    area_code_phone_contact_alt: initial?.area_code_phone_contact_alt ?? "",
    number_phone_contact_alt: initial?.number_phone_contact_alt ?? "",
    university_degree: initial?.university_degree ?? "",
    university_issued: initial?.university_issued ?? "",
    graduation_year:
      initial?.graduation_year !== undefined
        ? String(initial.graduation_year)
        : "",
    registry_number: initial?.registry_number ?? "",
    workplace: initial?.workplace ?? "",
    position: initial?.position ?? "",
  };
}

export function UserForm({
  mode,
  initialValues,
  submitting,
  errorMessage,
  onSubmitCreate,
  onSubmitUpdate,
  onCancel,
}: UserFormProps) {
  const [s, setS] = useState<State>(() => buildInitialState(initialValues));
  const [localError, setLocalError] = useState<string | null>(null);

  function set<K extends keyof State>(key: K, value: State[K]) {
    setS((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLocalError(null);

    if (mode === "create") {
      if (s.document_type === "") {
        setLocalError("Seleccioná el tipo de documento.");
        return;
      }
      const payload: CreateUserInput = {
        document_type: s.document_type,
        document_number: s.document_number.trim(),
        email: s.email.trim(),
        password: s.password,
        last_name: s.last_name.trim(),
        first_name: s.first_name.trim(),
        birthdate: s.birthdate,
        address: s.address.trim(),
        zip_code: s.zip_code.trim(),
        town: s.town.trim(),
        state: s.state.trim(),
        nationality: s.nationality.trim(),
        area_code_phone_contact: s.area_code_phone_contact.trim(),
        number_phone_contact: s.number_phone_contact.trim(),
        area_code_phone_contact_alt: s.area_code_phone_contact_alt.trim(),
        number_phone_contact_alt: s.number_phone_contact_alt.trim(),
        university_degree: s.university_degree.trim(),
        university_issued: s.university_issued.trim(),
        graduation_year: Number(s.graduation_year),
        registry_number: s.registry_number.trim(),
        workplace: s.workplace.trim(),
        position: s.position.trim(),
      };
      await onSubmitCreate?.(payload);
      return;
    }

    const payload: UpdateUserInput = {
      document_type: s.document_type === "" ? undefined : s.document_type,
      document_number: s.document_number.trim() || undefined,
      email: s.email.trim() || undefined,
      last_name: s.last_name.trim() || undefined,
      first_name: s.first_name.trim() || undefined,
      birthdate: s.birthdate || undefined,
      address: s.address.trim() || undefined,
      zip_code: s.zip_code.trim() || undefined,
      town: s.town.trim() || undefined,
      state: s.state.trim() || undefined,
      nationality: s.nationality.trim() || undefined,
      area_code_phone_contact: s.area_code_phone_contact.trim() || undefined,
      number_phone_contact: s.number_phone_contact.trim() || undefined,
      area_code_phone_contact_alt:
        s.area_code_phone_contact_alt.trim() || undefined,
      number_phone_contact_alt: s.number_phone_contact_alt.trim() || undefined,
      university_degree: s.university_degree.trim() || undefined,
      university_issued: s.university_issued.trim() || undefined,
      graduation_year:
        s.graduation_year === "" ? undefined : Number(s.graduation_year),
      registry_number: s.registry_number.trim() || undefined,
      workplace: s.workplace.trim() || undefined,
      position: s.position.trim() || undefined,
    };
    if (s.password) payload.password = s.password;
    await onSubmitUpdate?.(payload);
  }

  const inputCls =
    "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900";
  const selectCls =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-gray-900";
  const labelCls = "mb-1 block text-sm font-medium text-gray-700";
  const sectionCls = "rounded-md border border-gray-200 p-4";
  const sectionTitleCls = "mb-3 text-sm font-semibold text-gray-900";
  const reqMark = <span className="text-red-600">*</span>;
  const requiredInCreate = mode === "create";

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className={sectionCls}>
        <h2 className={sectionTitleCls}>Datos personales</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelCls}>
              Nombres {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.first_name}
              onChange={(e) => set("first_name", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
          <div>
            <label className={labelCls}>
              Apellido {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.last_name}
              onChange={(e) => set("last_name", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
          <div>
            <label className={labelCls}>
              Fecha de nacimiento {requiredInCreate && reqMark}
            </label>
            <input
              type="date"
              value={s.birthdate}
              onChange={(e) => set("birthdate", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
          <div>
            <label className={labelCls}>
              Nacionalidad {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.nationality}
              onChange={(e) => set("nationality", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
        </div>
      </div>

      <div className={sectionCls}>
        <h2 className={sectionTitleCls}>Documento</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelCls}>
              Tipo {requiredInCreate && reqMark}
            </label>
            <select
              value={s.document_type}
              onChange={(e) =>
                set("document_type", e.target.value as TipoDocumento | "")
              }
              className={selectCls}
              required={requiredInCreate}
            >
              <option value="">Seleccionar...</option>
              {TIPO_DOCUMENTO_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>
              Número {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.document_number}
              onChange={(e) => set("document_number", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
        </div>
      </div>

      <div className={sectionCls}>
        <h2 className={sectionTitleCls}>Cuenta</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelCls}>
              Email {requiredInCreate && reqMark}
            </label>
            <input
              type="email"
              value={s.email}
              onChange={(e) => set("email", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
          <div>
            <label className={labelCls}>
              {mode === "create" ? (
                <>Contraseña {reqMark}</>
              ) : (
                <>
                  Cambiar contraseña{" "}
                  <span className="text-gray-400">(opcional)</span>
                </>
              )}
            </label>
            <input
              type="password"
              value={s.password}
              onChange={(e) => set("password", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
              autoComplete="new-password"
              placeholder={
                mode === "edit" ? "Dejar vacío para no cambiar" : undefined
              }
            />
          </div>
        </div>
      </div>

      <div className={sectionCls}>
        <h2 className={sectionTitleCls}>Domicilio</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className={labelCls}>
              Domicilio {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.address}
              onChange={(e) => set("address", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
          <div>
            <label className={labelCls}>
              Código postal {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.zip_code}
              onChange={(e) => set("zip_code", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
          <div>
            <label className={labelCls}>
              Localidad {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.town}
              onChange={(e) => set("town", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}>
              Provincia {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.state}
              onChange={(e) => set("state", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
        </div>
      </div>

      <div className={sectionCls}>
        <h2 className={sectionTitleCls}>Contacto</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label className={labelCls}>
              Cód. área {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.area_code_phone_contact}
              onChange={(e) => set("area_code_phone_contact", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
          <div className="md:col-span-3">
            <label className={labelCls}>
              Teléfono {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.number_phone_contact}
              onChange={(e) => set("number_phone_contact", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
          <div>
            <label className={labelCls}>
              Cód. área alt. {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.area_code_phone_contact_alt}
              onChange={(e) =>
                set("area_code_phone_contact_alt", e.target.value)
              }
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
          <div className="md:col-span-3">
            <label className={labelCls}>
              Teléfono alternativo {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.number_phone_contact_alt}
              onChange={(e) => set("number_phone_contact_alt", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
        </div>
      </div>

      <div className={sectionCls}>
        <h2 className={sectionTitleCls}>Académico</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelCls}>
              Título universitario {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.university_degree}
              onChange={(e) => set("university_degree", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
          <div>
            <label className={labelCls}>
              Universidad {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.university_issued}
              onChange={(e) => set("university_issued", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
          <div>
            <label className={labelCls}>
              Año de egreso {requiredInCreate && reqMark}
            </label>
            <input
              type="number"
              value={s.graduation_year}
              onChange={(e) => set("graduation_year", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
              min={1900}
              max={2100}
            />
          </div>
          <div>
            <label className={labelCls}>
              Nº de matrícula {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.registry_number}
              onChange={(e) => set("registry_number", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
        </div>
      </div>

      <div className={sectionCls}>
        <h2 className={sectionTitleCls}>Laboral</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelCls}>
              Lugar de trabajo {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.workplace}
              onChange={(e) => set("workplace", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
          </div>
          <div>
            <label className={labelCls}>
              Cargo / posición {requiredInCreate && reqMark}
            </label>
            <input
              type="text"
              value={s.position}
              onChange={(e) => set("position", e.target.value)}
              className={inputCls}
              required={requiredInCreate}
            />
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
