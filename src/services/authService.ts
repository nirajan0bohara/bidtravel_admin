import { apiClient } from "../utils/api";
import { Admin } from "../types/admin";
import { CookieManager } from "../utils/cookies";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  user: {
    id: number;
    email: string;
    name: string;
    role: string;
    phoneNumber?: string;
    status: string;
    createdAt: string;
    updatedAt: string;
  };
}

export class AuthService {
  static async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>(
      "/auth/login",
      credentials
    );
    return response.data!;
  }

  static async validateToken(): Promise<boolean> {
    try {
      const response = await apiClient.get<{ valid: boolean }>(
        "/auth/validate"
      );
      return response.data?.valid || false;
    } catch {
      return false;
    }
  }

  static async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Always clear cookies on logout
      CookieManager.clearAuthData();
    }
  }

  // Convert API user to Admin type
  static convertUserToAdmin(user: LoginResponse["user"]): Admin {
    return {
      id: user.id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(
        user.name
      )}&size=128&background=0D8ABC&color=fff`,
    };
  }

  // Get current token from cookies
  static getCurrentToken(): string | null {
    return CookieManager.getToken();
  }

  // Check if user is authenticated via cookies
  static isAuthenticated(): boolean {
    return CookieManager.hasValidAuthCookies();
  }
}
