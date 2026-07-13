import { APP_NAME } from "./config";
import { apiFetch } from "./httpClient";

export type TipoDocumento = "DNI" | "CI";

export const TIPO_DOCUMENTO_OPTIONS: { value: TipoDocumento; label: string }[] = [
  { value: "DNI", label: "DNI" },
  { value: "CI", label: "CI" },
];

// AdminLevel del response de /user/auth (0|1|2). No confundir con UserAdminLevel
// del filtro de usuarios, que es 1|2|3 (segun swagger 2026-04-30).
export type AdminLevel = 0 | 1 | 2;

export type UserAdminLevel = 1 | 2 | 3;

export const USER_ADMIN_LEVEL_OPTIONS: { value: UserAdminLevel; label: string }[] = [
  { value: 1, label: "Nivel 1 - Revisor" },
  { value: 2, label: "Nivel 2 - Internal Admin" },
];

export type AuthenticatedUser = {
  id_user: number;
  access_token: string;
  is_admin: boolean;
  admin_level: AdminLevel;
  user_name: string;
  email: string;
  must_update_email: boolean;
};

export type UserAuthInput = {
  user: string;
  password: string;
  application?: string;
};

// Schema GetUserSchema (response /user/{id} y items de /user/filter)
export type User = {
  id: string;
  document_type: string;
  document_number: string;
  email?: string;
  last_name: string;
  first_name: string;
  birthdate?: string; // YYYY-MM-DD
  address?: string;
  zip_code?: string;
  town?: string;
  state?: string;
  nationality?: string;
  area_code_phone_contact?: string;
  number_phone_contact?: string;
  area_code_phone_contact_alt?: string;
  number_phone_contact_alt?: string;
  university_degree?: string;
  university_issued?: string;
  graduation_year?: number;
  registry_number?: string;
  workplace?: string;
  position?: string;
};

export type ListUsers = {
  users: User[];
  page: number;
  total_pages: number;
};

// FilterUserSchema (campos en español, segun swagger)
export type UserFilterInput = {
  id?: string;
  legajo?: string;
  apellido?: string;
  nombre?: string;
  tipo_documento?: TipoDocumento;
  numero_documento?: string;
  email?: string;
  admin_level?: UserAdminLevel;
  page: number;
  count_per_page: number;
};

// CreateUserSchema: todos requeridos
export type CreateUserInput = {
  document_type: string;
  document_number: string;
  email: string;
  password: string;
  last_name: string;
  first_name: string;
  birthdate: string; // YYYY-MM-DD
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
  graduation_year: number;
  registry_number: string;
  workplace: string;
  position: string;
};

// UpdateUserSchema: todos opcionales
export type UpdateUserInput = Partial<CreateUserInput>;

export type EntityCreated = {
  id: string;
};

export const userService = {
  authenticate(input: UserAuthInput): Promise<AuthenticatedUser> {
    return apiFetch<AuthenticatedUser>("/user/auth", {
      method: "POST",
      auth: false,
      body: {
        user: input.user,
        password: input.password,
        application: input.application ?? APP_NAME,
      },
    });
  },

  filter(input: UserFilterInput): Promise<ListUsers> {
    return apiFetch<ListUsers>("/user/filter", {
      method: "POST",
      body: input,
    });
  },

  // Trae todos los usuarios admin_level=1 (revisores). Pagina hasta agotar
  // el resultado para que el dropdown muestre el universo completo.
  async listRevisors(): Promise<User[]> {
    const PAGE_SIZE = 100;
    const all: User[] = [];
    let page = 1;
    while (true) {
      const res = await this.filter({
        admin_level: 1,
        page,
        count_per_page: PAGE_SIZE,
      });
      all.push(...res.users);
      if (page >= res.total_pages || res.users.length === 0) break;
      page += 1;
    }
    return all;
  },

  getOne(id: string | number): Promise<User> {
    return apiFetch<User>(`/user/${encodeURIComponent(String(id))}`);
  },

  create(input: CreateUserInput): Promise<EntityCreated> {
    return apiFetch<EntityCreated>("/user/", {
      method: "POST",
      auth: false,
      body: input,
    });
  },

  update(id: string | number, input: UpdateUserInput): Promise<void> {
    return apiFetch<void>(`/user/${encodeURIComponent(String(id))}`, {
      method: "PATCH",
      body: input,
    });
  },
};
