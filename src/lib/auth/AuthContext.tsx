"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AUTH_STORAGE_KEY } from "@/lib/services/config";
import {
  HttpError,
  MissingConfigError,
  NetworkError,
} from "@/lib/services/httpClient";
import {
  AuthenticatedUser,
  userService,
} from "@/lib/services/userService";

const REQUIRED_ADMIN_LEVEL = 2;
const INSUFFICIENT_PRIVILEGES_MSG =
  "Su usuario no tiene los suficientes privilegios para acceder a la plataforma.";

type LoginResult =
  | { ok: true }
  | { ok: false; error: string };

type AuthContextValue = {
  user: AuthenticatedUser | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  login: (user: string, password: string) => Promise<LoginResult>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): AuthenticatedUser | null {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthenticatedUser;
    if (parsed.admin_level !== REQUIRED_ADMIN_LEVEL) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const stored = readStoredUser();
    if (stored) {
      setUser(stored);
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
    setIsHydrated(true);
  }, []);

  const login = useCallback<AuthContextValue["login"]>(
    async (username, password) => {
      try {
        const authenticated = await userService.authenticate({
          user: username,
          password,
        });

        if (authenticated.admin_level !== REQUIRED_ADMIN_LEVEL) {
          return { ok: false, error: INSUFFICIENT_PRIVILEGES_MSG };
        }

        window.localStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify(authenticated),
        );
        setUser(authenticated);
        return { ok: true };
      } catch (err) {
        console.error("[auth] login error:", err);
        if (err instanceof HttpError) {
          if (err.status === 401 || err.status === 422) {
            return { ok: false, error: "Usuario o contraseña incorrectos." };
          }
          return {
            ok: false,
            error: `Error del servicio (${err.status}). Intentá nuevamente.`,
          };
        }
        if (err instanceof MissingConfigError) {
          return { ok: false, error: err.message };
        }
        if (err instanceof NetworkError) {
          return { ok: false, error: err.message };
        }
        return {
          ok: false,
          error:
            err instanceof Error
              ? err.message
              : "No se pudo conectar con el servidor.",
        };
      }
    },
    [],
  );

  const logout = useCallback(() => {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isHydrated,
      login,
      logout,
    }),
    [user, isHydrated, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
