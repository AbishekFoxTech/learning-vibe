import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { login as loginRequest } from "../api/auth";
import { getProfile } from "../api/user";
import { setSessionExpiredHandler } from "../api/client";
import { tokenStorage, userStorage } from "../utils/storage";
import { AuthUser } from "../api/types";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(async () => {
    await tokenStorage.clear();
    await userStorage.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
      userStorage.clear();
    });
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [token, savedUser] = await Promise.all([tokenStorage.get(), userStorage.get()]);
        if (token && savedUser) {
          setUser(savedUser);
        }
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await loginRequest(email, password);
    await tokenStorage.set(data.token);
    await tokenStorage.setRefresh(data.refreshToken);
    await userStorage.set(data.user);
    setUser(data.user);
  }, []);

  const refreshProfile = useCallback(async () => {
    const profile = await getProfile();
    setUser((prev) => {
      const merged: AuthUser = { ...(prev as AuthUser), ...profile };
      userStorage.set(merged);
      return merged;
    });
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, login, logout, refreshProfile }),
    [user, isLoading, login, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
