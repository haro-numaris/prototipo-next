import { create } from 'zustand';

interface User {
  id: string;
  name: string;
  email: string;
  profileId: string;
  status: string;
  visibilityScope: string;
  tags: string[];
  isOwner?: boolean;
  avatar?: string;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));
