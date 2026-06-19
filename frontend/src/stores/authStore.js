import toast from "react-hot-toast";
import { create } from "zustand";
import { api } from "../lib/api";

export const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem("campus_user") || "null"),
  token: localStorage.getItem("campus_token"),
  isAuthenticated: Boolean(localStorage.getItem("campus_token")),
  loading: false,
  stats: null,
  register: async (payload) => {
    set({ loading: true });
    try {
      const { data } = await api.post("/auth/register", payload);
      localStorage.setItem("campus_token", data.token);
      localStorage.setItem("campus_user", JSON.stringify(data.user));
      set({ user: data.user, token: data.token, isAuthenticated: true });
      toast.success("Welcome to Campus Marketplace");
    } finally {
      set({ loading: false });
    }
  },
  login: async (payload) => {
    set({ loading: true });
    try {
      const { data } = await api.post("/auth/login", payload);
      localStorage.setItem("campus_token", data.token);
      localStorage.setItem("campus_user", JSON.stringify(data.user));
      set({ user: data.user, token: data.token, isAuthenticated: true });
      toast.success("Logged in");
    } finally {
      set({ loading: false });
    }
  },
  logout: () => {
    localStorage.removeItem("campus_token");
    localStorage.removeItem("campus_user");
    set({ user: null, token: null, isAuthenticated: false, stats: null });
  },
  fetchProfile: async () => {
    if (!get().token) return;
    const { data } = await api.get("/auth/profile", { silent: true });
    localStorage.setItem("campus_user", JSON.stringify(data.user));
    set({ user: data.user, stats: data.stats, isAuthenticated: true });
  }
}));
