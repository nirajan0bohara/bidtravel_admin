import { Admin } from "../types/admin";

// Cookie utility functions for authentication
export class CookieManager {
  private static readonly TOKEN_COOKIE_NAME = "auth_token";
  private static readonly ADMIN_COOKIE_NAME = "admin_data";
  private static readonly COOKIE_EXPIRY_DAYS = 1;

  // Set a cookie with expiration
  private static setCookie(name: string, value: string, days: number): void {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    const expiresString = expires.toUTCString();

    const cookieString = `${name}=${encodeURIComponent(
      value
    )}; expires=${expiresString}; path=/; SameSite=Strict`;
    document.cookie = cookieString;
    console.log(`Cookie set: ${name}`, {
      expires: expiresString,
      value: value.substring(0, 20) + "...",
    });
  }

  // Get a cookie value
  private static getCookie(name: string): string | null {
    const nameEQ = name + "=";
    const ca = document.cookie.split(";");

    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === " ") c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) {
        const value = decodeURIComponent(c.substring(nameEQ.length, c.length));
        console.log(`Cookie found: ${name}`, value.substring(0, 20) + "...");
        return value;
      }
    }
    console.log(`Cookie not found: ${name}`);
    return null;
  }

  // Delete a cookie
  private static deleteCookie(name: string): void {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    console.log(`Cookie deleted: ${name}`);
  }

  // Save authentication data to cookies
  static saveAuthData(token: string, adminData: Admin): void {
    console.log("Saving auth data to cookies...");
    this.setCookie(this.TOKEN_COOKIE_NAME, token, this.COOKIE_EXPIRY_DAYS);
    this.setCookie(
      this.ADMIN_COOKIE_NAME,
      JSON.stringify(adminData),
      this.COOKIE_EXPIRY_DAYS
    );
    console.log("Auth data saved to cookies successfully");
  }

  // Load authentication data from cookies
  static loadAuthData(): { token: string | null; adminData: Admin | null } {
    console.log("Loading auth data from cookies...");
    const token = this.getCookie(this.TOKEN_COOKIE_NAME);
    const adminDataString = this.getCookie(this.ADMIN_COOKIE_NAME);

    let adminData: Admin | null = null;
    if (adminDataString) {
      try {
        adminData = JSON.parse(adminDataString) as Admin;
        console.log("Admin data parsed successfully:", adminData);
      } catch (error) {
        console.error("Error parsing admin data from cookie:", error);
        this.clearAuthData();
      }
    }

    const result = { token, adminData };
    console.log("Auth data loaded from cookies:", {
      hasToken: !!token,
      hasAdmin: !!adminData,
    });
    return result;
  }

  // Clear authentication data from cookies
  static clearAuthData(): void {
    console.log("Clearing auth data from cookies...");
    this.deleteCookie(this.TOKEN_COOKIE_NAME);
    this.deleteCookie(this.ADMIN_COOKIE_NAME);
    console.log("Auth data cleared from cookies");
  }

  // Check if authentication cookies exist and are not expired
  static hasValidAuthCookies(): boolean {
    const { token, adminData } = this.loadAuthData();
    const hasValid = !!(token && adminData);
    console.log("Has valid auth cookies:", hasValid);
    return hasValid;
  }

  // Get token from cookies
  static getToken(): string | null {
    return this.getCookie(this.TOKEN_COOKIE_NAME);
  }

  // Debug method to check cookie status (useful for development)
  static debugCookies(): void {
    console.log("=== Cookie Debug Info ===");
    console.log("All cookies:", document.cookie);
    console.log("Auth token exists:", !!this.getCookie(this.TOKEN_COOKIE_NAME));
    console.log("Admin data exists:", !!this.getCookie(this.ADMIN_COOKIE_NAME));
    console.log("Has valid auth cookies:", this.hasValidAuthCookies());

    const { token, adminData } = this.loadAuthData();
    if (token) {
      console.log("Token (first 20 chars):", token.substring(0, 20) + "...");
    }
    if (adminData) {
      console.log("Admin data:", adminData);
    }
    console.log("========================");
  }
}
