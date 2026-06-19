import { create } from "zustand";
import { api } from "../lib/api";

export const useNotificationStore = create((set) => ({
  notifications: [],
  fetchNotifications: async () => {
    const { data } = await api.get("/notifications", { silent: true });
    set({ notifications: data.notifications });
  },
  markAsRead: async (id) => {
    const { data } = await api.patch(`/notifications/${id}/read`);
    set((state) => ({ notifications: state.notifications.map((item) => (item._id === id ? data.notification : item)) }));
  }
}));
