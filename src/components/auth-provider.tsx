"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import axios from "axios";
import { api, getApiError, services } from "@/lib/api";
import type { User } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  authError: string | null;
  login: (input: { email: string; password: string }) => Promise<User>;
  register: (input: Parameters<typeof services.register>[0]) => Promise<User>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    services.getMe()
      .then((currentUser) => {
        if (!active) return;
        setUser(currentUser);
        setAuthError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          setUser(null);
          setAuthError(null);
        } else {
          setAuthError(getApiError(error));
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function login(input: { email: string; password: string }) {
    const nextUser = await services.login(input);
    setUser(nextUser);
    setAuthError(null);
    return nextUser;
  }

  async function register(input: Parameters<typeof services.register>[0]) {
    const nextUser = await services.register(input);
    setUser(nextUser);
    setAuthError(null);
    return nextUser;
  }

  async function logout() {
    try {
      await services.logout();
    } finally {
      setUser(null);
    }
  }

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) onUnauthorized();
        return Promise.reject(error);
      },
    );
    return () => {
      api.interceptors.response.eject(interceptor);
    };
  }, []);

  const value = { user, loading, authError, login, register, logout, setUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
