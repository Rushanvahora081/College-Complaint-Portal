import { createContext, useContext, useEffect, useState } from "react";
import { api, clearToken, getToken, setToken } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = getToken();
    if (!t) {
      setLoading(false);
      return;
    }
    api("/api/auth/me")
      .then((d) => setUserState(d.user))
      .catch(() => {
        clearToken();
        setUserState(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(token, userData) {
    setToken(token);
    setUserState(userData);
  }

  function logout() {
    clearToken();
    setUserState(null);
  }

  function setUser(u) {
    setUserState(u);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
