"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api";
import { User } from "@finsight/shared";

interface AuthContextValue {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const response = await apiClient.post<{ accessToken: string; refreshToken: string }>("/auth/refresh", {});
        if (response.success) {
          setAccessToken(response.data.accessToken);
        } else {
          setAccessToken(null);
        }
      } catch (error) {
        setAccessToken(null);
      } finally {
        setIsLoading(false);
      }
    };
    bootstrap();
  }, []);

  useEffect(() => {
    apiClient.setAccessToken(accessToken);
    apiClient.setLogoutHandler(() => {
      setAccessToken(null);
      setUser(null);
      router.replace("/login");
    });
  }, [accessToken, router]);

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await apiClient.post<{ user: User; accessToken: string }>("/auth/login", { email, password });
      if (response.success) {
        setUser(response.data.user);
        setAccessToken(response.data.accessToken);
        router.replace("/");
      }
    } catch (error) {
      setAccessToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await apiClient.post<{ user: User; accessToken: string }>("/auth/register", {
        name,
        email,
        password
      });
      if (response.success) {
        setUser(response.data.user);
        setAccessToken(response.data.accessToken);
        router.replace("/");
      }
    } catch (error) {
      setAccessToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await apiClient.post("/auth/logout", {});
    } catch (error) {
      // ignore
    } finally {
      setAccessToken(null);
      setUser(null);
      router.replace("/login");
    }
  };

  const value = useMemo(
    () => ({ user, accessToken, isLoading, login, register, logout }),
    [user, accessToken, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
