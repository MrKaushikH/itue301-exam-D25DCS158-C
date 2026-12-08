import { createContext, useContext, useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "swiftparcel_auth";
const AuthContext = createContext(null);

function isTokenExpired(token) {
  if (!token || typeof token !== "string") return true;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const payload = JSON.parse(atob(parts[1]));
    if (!payload.exp) return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

function loadInitialAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { customer: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    if (!parsed.token || isTokenExpired(parsed.token)) {
      localStorage.removeItem(STORAGE_KEY);
      return { customer: null, token: null, role: null };
    }
    return {
      customer: parsed.customer || null,
      token: parsed.token,
      role: parsed.customer?.role || parsed.role || null,
    };
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadInitialAuth);

  const login = useCallback((customerData, jwtToken) => {
    const nextState = {
      customer: customerData,
      token: jwtToken,
      role: customerData?.role || null,
    };
    setAuth(nextState);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  }, []);

  const logout = useCallback(() => {
    setAuth({ customer: null, token: null, role: null });
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  // Periodically check token expiry
  useEffect(() => {
    if (auth.token && isTokenExpired(auth.token)) {
      logout();
    }
  }, [auth.token, logout]);

  const value = {
    customer: auth.customer,
    token: auth.token,
    role: auth.role,
    isAuthenticated: Boolean(auth.token && auth.customer),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
