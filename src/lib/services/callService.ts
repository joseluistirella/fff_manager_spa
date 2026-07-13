import { apiFetch } from "./httpClient";

export type CallType = 1 | 2 | 3 | 4;

export const CALL_TYPE_LABEL: Record<CallType, string> = {
  1: "Premio anual",
  2: "Bienal",
  3: "Subsidios",
  4: "Becas",
};

export const CALL_TYPE_OPTIONS: { value: CallType; label: string }[] = [
  { value: 1, label: "Premio anual" },
  { value: 2, label: "Bienal" },
  { value: 3, label: "Subsidios" },
  { value: 4, label: "Becas" },
];

export type Order = "ASC" | "DESC";

// Item devuelto por /call/filter
export type FilterCall = {
  id: string;
  description: string;
  due_date: string; // ISO date-time
  type: CallType;
  opening_date?: string;
  enable?: number; // 1 / 0
  order?: number;
  order_year?: number;
  status_code?: number;
  revisor_date_from?: string; // ISO date-time
  revisor_date_to?: string; // ISO date-time
  revisor_user_id?: number;
};

export type ListCalls = {
  calls: FilterCall[];
  page: number;
  total_pages: number;
};

export type CallFilterInput = {
  id?: string;
  type?: CallType;
  description?: string;
  order_year?: number;
  due_date_order?: Order;
  page: number;
  count_per_page: number;
};

export type CreateCallInput = {
  description: string;
  type: CallType;
  due_date: string; // ISO date-time
  opening_date: string; // ISO date-time
  enable: number; // 1 / 0
  order: number;
  order_year: number;
  terms_conditions_pdf_content: string; // base64
  poster_pdf_content: string; // base64
  revisor_date_from?: string; // ISO date-time, opcional
  revisor_date_to?: string; // ISO date-time, opcional
  revisor_user_id?: number; // id del usuario revisor (admin_level=3), opcional
};

// AdminUpdateCallSchema: edita los mismos campos que UpdateCallSchema y
// ademas permite (opcionalmente) actualizar los PDFs (terminos & afiche)
// en la misma request.
export type UpdateCallInput = Partial<{
  description: string;
  type: CallType;
  due_date: string;
  opening_date: string;
  enable: number;
  order: number;
  order_year: number;
  terms_conditions_pdf_content: string; // base64
  poster_pdf_content: string; // base64
  // Los 3 campos de revision aceptan null para limpiar el valor
  // existente (PATCH no podria distinguir "no tocar" vs "borrar" si
  // mandaramos undefined siempre).
  revisor_date_from: string | null;
  revisor_date_to: string | null;
  revisor_user_id: number | null;
}>;

// /call/get-one/{id} no esta tipado en swagger; uso un superset razonable.
export type GetCall = FilterCall & {
  terms_conditions_pdf_content?: string;
  poster_pdf_content?: string;
};

export const callService = {
  filter(input: CallFilterInput): Promise<ListCalls> {
    return apiFetch<ListCalls>("/call/filter", {
      method: "POST",
      body: input,
    });
  },

  getOne(id: string | number): Promise<GetCall> {
    return apiFetch<GetCall>(`/call/get-one/${encodeURIComponent(String(id))}`);
  },

  create(input: CreateCallInput): Promise<unknown> {
    return apiFetch<unknown>("/call/", {
      method: "POST",
      body: input,
    });
  },

  update(id: string | number, input: UpdateCallInput): Promise<void> {
    // /admin/call/{id} acepta los PDFs opcionales (AdminUpdateCallSchema).
    return apiFetch<void>(`/admin/call/${encodeURIComponent(String(id))}`, {
      method: "PATCH",
      body: input,
    });
  },
};
