import { create } from 'zustand';
import { User, INITIAL_DATA, Profile } from './mockData';
import { useProfileStore } from './profileStore';

interface UsersStore {
  users: User[];
  updateUser: (id: string, updates: Partial<User>, requestedBy: { isAdmin: boolean; permissions: any }) => Promise<void>;
  addUser: (user: Omit<User, 'id'>, requestedBy: { isAdmin: boolean; permissions: any }) => Promise<void>;
  deleteUser: (id: string) => void;
  getAdminCount: () => number;
}

export const useUsersStore = create<UsersStore>((set, get) => ({
  users: INITIAL_DATA.users,

  getAdminCount: () => {
    return get().users.filter(u => u.profileId === 'sys-admin' && u.status === 'active').length;
  },

  updateUser: async (id, updates, requestedBy) => {
    // MOCK BACKEND VALIDATION
    const currentUser = get().users.find(u => u.id === id);
    if (!currentUser) throw new Error("Usuario no encontrado");

    // Rule 1 & 2: Anti-privilege escalation
    if (updates.profileId === 'sys-admin') {
      const canAssignAdmin = requestedBy.isAdmin || requestedBy.permissions?.users?.assign_admin;
      if (!canAssignAdmin) {
        throw new Error("Solo un Administrador puede asignar este perfil."); // 403
      }
    }

    // Rule 4: Minimum 1 admin
    // If we are changing the profile of an admin to something else, or deactivating an admin
    const isCurrentlyAdmin = currentUser.profileId === 'sys-admin' && currentUser.status === 'active';
    const isRemovingAdminPrivileges = 
      (updates.profileId && updates.profileId !== 'sys-admin') || 
      (updates.status && updates.status !== 'active');

    if (isCurrentlyAdmin && isRemovingAdminPrivileges) {
      const activeAdmins = get().getAdminCount();
      if (activeAdmins <= 1) {
        throw new Error("La organización debe tener al menos un Administrador activo."); // 409
      }
    }

    // Apply Update
    set((state) => ({
      users: state.users.map(u => u.id === id ? { ...u, ...updates } : u)
    }));
  },

  addUser: async (user, requestedBy) => {
    // MOCK BACKEND VALIDATION
    if (user.profileId === 'sys-admin') {
      const canAssignAdmin = requestedBy.isAdmin || requestedBy.permissions?.users?.assign_admin;
      if (!canAssignAdmin) {
        throw new Error("Solo un Administrador puede asignar este perfil."); // 403
      }
    }

    const newUser = {
      ...user,
      id: `user-${Date.now()}`
    };

    set((state) => ({
      users: [...state.users, newUser]
    }));
  },

  deleteUser: (id) => {
    set((state) => ({
      users: state.users.filter(u => u.id !== id)
    }));
  }
}));
