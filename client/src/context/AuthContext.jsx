import { createContext, useContext, useEffect, useState } from "react";
import { fetchCurrentUser, loginWithCode } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("kameti_token"));
  const [role, setRole] = useState(() => localStorage.getItem("kameti_role"));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function verifySession() {
      const storedToken = localStorage.getItem("kameti_token");
      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetchCurrentUser();
        if (res.success && res.role) {
          setRole(res.role);
          localStorage.setItem("kameti_role", res.role);
        } else {
          logout();
        }
      } catch (_err) {
        // Token invalid or server returned error
        logout();
      } finally {
        setIsLoading(false);
      }
    }

    verifySession();
  }, []);

  async function login(code) {
    const res = await loginWithCode(code);
    if (res.success && res.token && res.role) {
      localStorage.setItem("kameti_token", res.token);
      localStorage.setItem("kameti_role", res.role);
      setToken(res.token);
      setRole(res.role);
      return res;
    }
    throw new Error(res.message || "Login failed");
  }

  function logout() {
    localStorage.removeItem("kameti_token");
    localStorage.removeItem("kameti_role");
    setToken(null);
    setRole(null);
  }

  const value = {
    token,
    role,
    isAuthenticated: Boolean(token && role),
    isAdmin: role === "admin",
    isMember: role === "member",
    isLoading,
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
