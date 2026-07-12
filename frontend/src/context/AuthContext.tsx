import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import api from "../lib/api";
import { User } from "../types";

interface AuthContextType {
  user: User | null; token: string | null; login: (email: string, password: string, role?: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>; logout: () => void; loading: boolean;
}

const AuthContext = createContext<AuthContextType>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      api.get("/auth/me").then(r => setUser(r.data)).catch(() => { localStorage.removeItem("token"); setToken(null); }).finally(() => setLoading(false));
    } else setLoading(false);
  }, [token]);

  const login = async (email: string, password: string, role?: string) => {
    const { data } = await api.post("/auth/login", { email, password, role });
    localStorage.setItem("token", data.token); setToken(data.token); setUser(data.user);
  };

  const signup = async (email: string, password: string, name: string) => {
    const { data } = await api.post("/auth/signup", { email, password, name });
    localStorage.setItem("token", data.token); setToken(data.token); setUser(data.user);
  };

  const logout = () => { localStorage.removeItem("token"); setToken(null); setUser(null); };

  return <AuthContext.Provider value={{ user, token, login, signup, logout, loading }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
