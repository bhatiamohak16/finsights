import { ApiResponse } from "@finsight/shared";

const baseUrl = `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1`;

class ApiClient {
  private accessToken: string | null = null;
  private logoutHandler: (() => void) | null = null;

  setAccessToken(token: string | null) {
    try {
      this.accessToken = token;
    } catch (error) {
      this.accessToken = null;
    }
  }

  setLogoutHandler(handler: () => void) {
    try {
      this.logoutHandler = handler;
    } catch (error) {
      this.logoutHandler = null;
    }
  }

  private async request<T>(
    path: string,
    options: RequestInit,
    retry = true
  ): Promise<ApiResponse<T>> {
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string> ?? {})
      };
      if (this.accessToken) {
        headers.Authorization = `Bearer ${this.accessToken}`;
      }

      const response = await fetch(`${baseUrl}${path}`, {
        ...options,
        headers,
        credentials: "include"
      });

      if (response.status === 401 && retry) {
        const refreshed = await this.refreshToken();
        if (refreshed) {
          return this.request<T>(path, options, false);
        }
        this.logoutHandler?.();
      }

      return (await response.json()) as ApiResponse<T>;
    } catch (error) {
      return { success: false, error: { code: "FETCH_ERROR", message: "Network error" } };
    }
  }

  private async refreshToken(): Promise<boolean> {
    try {
      const response = await fetch(`${baseUrl}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      });
      if (!response.ok) return false;
      const json = (await response.json()) as ApiResponse<{ accessToken: string }>;
      if (json.success) {
        this.accessToken = json.data.accessToken;
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  get<T>(path: string): Promise<ApiResponse<T>> {
    return this.request<T>(path, { method: "GET" });
  }

  post<T>(path: string, body: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(path, { method: "POST", body: JSON.stringify(body) });
  }

  put<T>(path: string, body: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(path, { method: "PUT", body: JSON.stringify(body) });
  }

  patch<T>(path: string, body: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(path, { method: "PATCH", body: JSON.stringify(body) });
  }

  delete<T>(path: string): Promise<ApiResponse<T>> {
    return this.request<T>(path, { method: "DELETE" });
  }
}

export const apiClient = new ApiClient();
