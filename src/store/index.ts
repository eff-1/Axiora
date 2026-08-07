import { create } from "zustand";

// ============================================================
// UI Store — modals, sidebar, global UI state
// Blueprint Ch. 13.6 — Zustand → Client State
// ============================================================

interface UIStore {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;

  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;

  activeModal: string | null;
  openModal: (id: string) => void;
  closeModal: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  commandPaletteOpen: false,
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

  activeModal: null,
  openModal: (id) => set({ activeModal: id }),
  closeModal: () => set({ activeModal: null }),
}));

// ============================================================
// Notification Store — real-time platform alerts
// ============================================================

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  readAt?: string;
  link?: string;
  createdAt: string;
}

interface NotificationStore {
  notifications: NotificationItem[];
  unreadCount: number;
  setNotifications: (items: NotificationItem[]) => void;
  markAllRead: () => void;
  addNotification: (item: Omit<NotificationItem, "id" | "createdAt">) => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],
  unreadCount: 0,
  setNotifications: (items) =>
    set({ notifications: items, unreadCount: items.filter((n) => !n.readAt).length }),
  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, readAt: new Date().toISOString() })),
      unreadCount: 0,
    })),
  addNotification: (item) =>
    set((s) => {
      const newItem: NotificationItem = {
        ...item,
        id: `notif-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      return {
        notifications: [newItem, ...s.notifications],
        unreadCount: s.unreadCount + 1,
      };
    }),
}));
