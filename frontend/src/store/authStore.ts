import { create } from "zustand"
import api from "../lib/api"
import { User } from "../types"

interface AuthState {
  user: User | null
  token: string | null
  loading: boolean
  login: (email: string, password: string, role?: string) => Promise<void>
  signup: (email: string, password: string, name: string, role?: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem("token"),
  loading: true,

  login: async (email, password, role) => {
    const { data } = await api.post("/auth/login", { email, password, role })
    localStorage.setItem("token", data.token)
    set({ user: data.user, token: data.token })
  },

  signup: async (email, password, name, role) => {
    const { data } = await api.post("/auth/signup", { email, password, name, role })
    localStorage.setItem("token", data.token)
    set({ user: data.user, token: data.token })
  },

  logout: () => {
    localStorage.removeItem("token")
    set({ user: null, token: null })
  },
}))

export async function initAuth() {
  const token = localStorage.getItem("token")
  const state = useAuthStore.getState()
  if (!token) {
    useAuthStore.setState({ loading: false })
    return
  }
  try {
    const r = await api.get("/auth/me")
    useAuthStore.setState({ user: r.data, loading: false })
  } catch {
    localStorage.removeItem("token")
    useAuthStore.setState({ user: null, token: null, loading: false })
  }
}
