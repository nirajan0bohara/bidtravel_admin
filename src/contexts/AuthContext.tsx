import React, { createContext, useContext, useState, useEffect } from "react";
import { Admin } from "../types/admin";
import { CookieManager } from "../utils/cookies";

interface AuthContextType {
  admin: Admin | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshAuth: () => Promise<void>;
  getAuthHeaders: () => Record<string, string>;
}

interface LoginResponse {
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
    // Add other fields as needed
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Separate hook function for better Fast Refresh compatibility
function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// Separate provider component for better Fast Refresh compatibility
function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  // API base URL
  const API_BASE_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";

  // Convert API user to Admin type
  const convertUserToAdmin = (user: LoginResponse["user"]): Admin => {
    return {
      id: user.id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(
        user.name
      )}&size=128&background=0D8ABC&color=fff`,
    };
  };

  // Validate admin data structure
  const isValidAdmin = (data: unknown): data is Admin => {
    if (!data || typeof data !== "object") return false;
    const adminData = data as Record<string, unknown>;
    return (
      typeof adminData.id === "string" &&
      typeof adminData.name === "string" &&
      typeof adminData.email === "string" &&
      typeof adminData.role === "string" &&
      typeof adminData.avatar === "string"
    );
  };

  // Load auth data from cookies
  const loadAuthFromCookies = (): {
    admin: Admin | null;
    token: string | null;
  } => {
    try {
      const { token: savedToken, adminData: savedAdmin } =
        CookieManager.loadAuthData();

      if (!savedAdmin || !savedToken) return { admin: null, token: null };

      if (isValidAdmin(savedAdmin)) {
        return { admin: savedAdmin, token: savedToken };
      }

      // Invalid data structure, remove it
      CookieManager.clearAuthData();
      return { admin: null, token: null };
    } catch {
      // Invalid data, remove it
      CookieManager.clearAuthData();
      return { admin: null, token: null };
    }
  };

  // Save auth data to cookies
  const saveAuthToCookies = (adminData: Admin, authToken: string): void => {
    CookieManager.saveAuthData(authToken, adminData);
  };

  // Clear auth data from cookies
  const clearAuthFromCookies = (): void => {
    CookieManager.clearAuthData();
  };

  // Get authentication headers for API calls
  const getAuthHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return headers;
  };

  // Validate token with server
  // Validate JWT token locally (no API call)
  const validateToken = async (authToken: string): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const [, payloadBase64] = authToken.split(".");
      if (!payloadBase64) return false;
      const payloadJson = atob(
        payloadBase64.replace(/-/g, "+").replace(/_/g, "/")
      );
      const payload = JSON.parse(payloadJson);
      if (!payload || typeof payload.exp !== "number") return false;
      // Check if token is expired
      const now = Math.floor(Date.now() / 1000);
      return payload.exp > now;
    } catch (error) {
      console.error("Token validation error:", error);
      return false;
    }
  };

  // Refresh token (if your backend supports it)
  const refreshToken = async (): Promise<boolean> => {
    try {
      // Since your API doesn't return refreshToken, we'll just validate the current token
      const currentToken = CookieManager.getToken();
      if (!currentToken) return false;

      const isValid = await validateToken(currentToken);
      if (isValid) {
        return true;
      }

      return false;
    } catch (error) {
      console.error("Token refresh error:", error);
      return false;
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        console.log("Initializing auth...");
        const { admin: savedAdmin, token: savedToken } = loadAuthFromCookies();
        console.log("Loaded from cookies:", {
          hasAdmin: !!savedAdmin,
          hasToken: !!savedToken,
        });

        if (savedAdmin && savedToken) {
          // Validate token with server
          const isTokenValid = await validateToken(savedToken);
          console.log("Token validation result:", isTokenValid);

          if (isTokenValid) {
            setAdmin(savedAdmin);
            setToken(savedToken);
            console.log("Auth initialized successfully");
          } else {
            // Try to refresh token
            const refreshSuccess = await refreshToken();
            if (!refreshSuccess) {
              clearAuthFromCookies();
              console.log("Token refresh failed, cleared cookies");
            }
          }
        } else {
          console.log("No saved auth data found");
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        clearAuthFromCookies();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Login failed");
      }

      const data: LoginResponse = await response.json();

      if (data.success && data.user && data.token) {
        const adminData = convertUserToAdmin(data.user);
        setAdmin(adminData);
        setToken(data.token);
        saveAuthToCookies(adminData, data.token);
        console.log("Login successful, cookies saved");
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = (): void => {
    setAdmin(null);
    setToken(null);
    clearAuthFromCookies();
    console.log("Logout successful, cookies cleared");
  };

  const refreshAuth = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const refreshSuccess = await refreshToken();
      if (!refreshSuccess) {
        setAdmin(null);
        setToken(null);
        clearAuthFromCookies();
      }
    } catch (error) {
      console.error("Error refreshing authentication:", error);
      setAdmin(null);
      setToken(null);
      clearAuthFromCookies();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: !!admin && !!token,
        isLoading,
        login,
        logout,
        refreshAuth,
        getAuthHeaders,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

// Export both the hook and provider
export { useAuth, AuthProvider };
