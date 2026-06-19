import toast from "react-hot-toast";
import { create } from "zustand";
import { api } from "../lib/api";

export const useWantedStore = create((set) => ({
  wantedPosts: [],
  loading: false,
  matches: [],
  fetchWantedPosts: async (params = {}) => {
    set({ loading: true });
    const { data } = await api.get("/wanted", { params, silent: true });
    set({ wantedPosts: data.items, loading: false });
  },
  createWantedPost: async (payload) => {
    const { data } = await api.post("/wanted", payload);
    set((state) => ({ wantedPosts: [data.post, ...state.wantedPosts], matches: data.matches || [] }));
    toast.success("Wanted post created");
    return data.post;
  },
  updateWantedPost: async (id, payload) => {
    const { data } = await api.put(`/wanted/${id}`, payload);
    set((state) => ({
      wantedPosts: data.post.status === "closed"
        ? state.wantedPosts.filter((item) => item._id !== id)
        : state.wantedPosts.map((item) => (item._id === id ? data.post : item))
    }));
    toast.success("Wanted post updated");
  },
  deleteWantedPost: async (id) => {
    await api.delete(`/wanted/${id}`);
    set((state) => ({ wantedPosts: state.wantedPosts.filter((item) => item._id !== id) }));
    toast.success("Wanted post deleted");
  }
}));
