import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try { return JSON.parse(localStorage.getItem("zavion_admin")) || null; } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("zavion_admin_token");
    if (!token) { setLoading(false); return; }

    api.get("/auth/me")
      .then(({ data }) => setAdmin(data.admin))
      .catch(() => {
        localStorage.removeItem("zavion_admin_token");
        localStorage.removeItem("zavion_admin");
        setAdmin(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("zavion_admin_token", data.token);
    localStorage.setItem("zavion_admin", JSON.stringify(data.admin));
    setAdmin(data.admin);
    return data.admin;
  };

  const logout = async () => {
    try { await api.post("/auth/logout"); } catch {}
    localStorage.removeItem("zavion_admin_token");
    localStorage.removeItem("zavion_admin");
    setAdmin(null);
  };

  // "admin" = full access. "receptionist" = dashboard access without the
  // ability to add/edit/delete spaces (see pages/admin/AdminSpaces.jsx).
  const isAdmin = admin?.role === "admin";

  const value = useMemo(
    () => ({ admin, loading, isAuthenticated: !!admin, isAdmin, login, logout }),
    [admin, loading, isAdmin]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
