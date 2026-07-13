import { AUTH_STORAGE_KEY, BASE_URL } from "./config";

type StoredAuth = { access_token?: string };

function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAuth;
    return parsed.access_token ?? null;
  } catch {
    return null;
  }
}

export type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  // Si false, no inyecta el header Authorization (default true)
  auth?: boolean;
};

export class HttpError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, message: string, body: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

export class MissingConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MissingConfigError";
  }
}

export class NetworkError extends Error {
  cause?: unknown;
  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "NetworkError";
    this.cause = cause;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, headers, auth = true, ...rest } = options;

  const finalHeaders = new Headers(headers);
  if (body !== undefined && !finalHeaders.has("Content-Type")) {
    finalHeaders.set("Content-Type", "application/json");
  }
  if (!finalHeaders.has("Accept")) {
    finalHeaders.set("Accept", "application/json");
  }
  if (auth) {
    const token = getStoredToken();
    if (token) finalHeaders.set("Authorization", `Bearer ${token}`);
  }

  let url: string;
  if (path.startsWith("http")) {
    url = path;
  } else {
    if (!BASE_URL) {
      throw new MissingConfigError(
        "NEXT_PUBLIC_API_BASE_URL no esta definida. Configurala en .env.development y reinicia 'npm run dev'.",
      );
    }
    url = `${BASE_URL}${path}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new NetworkError(
      `Fallo de red al llamar ${url}. Verifica que el backend este accesible y que CORS permita el origin del frontend.`,
      err,
    );
  }

  let payload: unknown = null;
  if (response.status !== 204) {
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      payload = await response.json().catch(() => null);
    } else {
      payload = await response.text().catch(() => null);
    }
  }

  if (!response.ok) {
    throw new HttpError(
      response.status,
      `Request failed with status ${response.status}`,
      payload,
    );
  }

  return payload as T;
}
