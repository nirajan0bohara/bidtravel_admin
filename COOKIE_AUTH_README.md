# Cookie-Based Authentication System

## Overview

This project now uses HTTP cookies instead of localStorage for authentication persistence. This provides better security and automatic expiration handling.

## Features

### 1. **1-Day Session Persistence**

- Authentication cookies automatically expire after 1 day
- No need to login again during the same day
- Automatic cleanup of expired sessions

### 2. **Secure Cookie Settings**

- `SameSite=Strict` for CSRF protection
- `path=/` to ensure cookies are available across the app
- Automatic URL encoding/decoding of cookie values

### 3. **Automatic Token Validation**

- Server-side token validation on app initialization
- Automatic cleanup of invalid tokens
- Graceful fallback to login when tokens expire

## How It Works

### Cookie Storage

- `auth_token`: Stores the JWT authentication token
- `admin_data`: Stores the admin user information (JSON encoded)

### Cookie Expiration

- Cookies are set with a 1-day expiration
- Automatic cleanup when cookies expire
- Manual cleanup on logout

### Authentication Flow

1. User logs in → Cookies are set with 1-day expiration
2. App refreshes → Cookies are read and validated with server
3. Token expires → User is redirected to login
4. User logs out → Cookies are immediately cleared

## Usage

### In Components

```typescript
import { useAuth } from "../contexts/AuthContext";

const MyComponent = () => {
  const { isAuthenticated, admin, login, logout } = useAuth();

  // Authentication state is automatically managed
  // Cookies handle persistence across browser sessions
};
```

### Debugging

```typescript
import { CookieManager } from "../utils/cookies";

// Check cookie status in browser console
CookieManager.debugCookies();
```

## Benefits Over localStorage

1. **Automatic Expiration**: Cookies expire automatically, localStorage doesn't
2. **Better Security**: Cookies can be configured with security flags
3. **Server-Side Access**: Cookies can be read by server-side code if needed
4. **Automatic Cleanup**: Expired cookies are automatically removed by the browser

## Migration Notes

- Previous localStorage data will be ignored
- Users will need to login once after the update
- All authentication state is now managed through cookies
- Theme preferences still use localStorage (unchanged)
