"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { apiFetch, setTokens, clearTokens } from "@/lib/api";
import type { User, AuthTokens, LoginPayload, RegisterPayload } from "@/lib/types";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const data = await apiFetch<User>("/identity/me/");
      setUser(data);
    } catch {
      setUser(null);
      clearTokens();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [fetchUser]);

  const login = async (payload: LoginPayload) => {
    const data = await apiFetch<{ user: User; tokens: AuthTokens }>(
      "/identity/login/",
      { method: "POST", body: JSON.stringify(payload) }
    );
    setTokens(data.tokens.access, data.tokens.refresh);
    setUser(data.user);
  };

  const register = async (payload: RegisterPayload) => {
    const data = await apiFetch<{ user: User; tokens: AuthTokens }>(
      "/identity/register/",
      { method: "POST", body: JSON.stringify(payload) }
    );
    setTokens(data.tokens.access, data.tokens.refresh);
    setUser(data.user);
  };

  const logout = async () => {
    const refresh = localStorage.getItem("refresh_token");
    try {
      await apiFetch("/identity/logout/", {
        method: "POST",
        body: JSON.stringify({ refresh }),
      });
    } catch {
      // ignore
    }
    clearTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
