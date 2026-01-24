import { create } from 'zustand';
import { User, INITIAL_DATA } from './mockData';
import { usersAPI } from './api';

interface UsersStore {
  users: User[];
  isLoading: boolean;
  isInitialized: boolean;
  fetchUsers: () => Promise<void>;
  updateUser: (id: string, updates: Partial<User>, requestedBy: { isAdmin: boolean; permissions: any }) => Promise<void>;
  addUser: (user: Omit<User, 'id'>, requestedBy: { isAdmin: boolean; permissions: any }) => Promise<void>;
  deleteUser: (id: string) => void;
  getAdminCount: () => number;
}

export const useUsersStore = create<UsersStore>((set, get) => ({
  users: INITIAL_DATA.users,
  isLoading: false,
  isInitialized: false,

  fetchUsers: async () => {
    if (get().isLoading) return;
    set({ isLoading: true });
    try {
      const data = await usersAPI.list();
      if (data && data.length > 0) {
        set({ users: data, isInitialized: true });
      } else {
        set({ isInitialized: true });
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  getAdminCount: () => {
    return get().users.filter(u => u.profileId === 'sys-admin' && u.status === 'active').length;
  },

  updateUser: async (id, updates, requestedBy) => {
    const currentUser = get().users.find(u => u.id === id);
    if (!currentUser) throw new Error("Usuario no encontrado");

    if (updates.profileId === 'sys-admin') {
      const canAssignAdmin = requestedBy.isAdmin || requestedBy.permissions?.users?.assign_admin;
      if (!canAssignAdmin) {
        throw new Error("Solo un Administrador puede asignar este perfil.");
      }
    }

    const isCurrentlyAdmin = currentUser.profileId === 'sys-admin' && currentUser.status === 'active';
    const isRemovingAdminPrivileges = 
      (updates.profileId && updates.profileId !== 'sys-admin') || 
      (updates.status && updates.status !== 'active');

    if (isCurrentlyAdmin && isRemovingAdminPrivileges) {
      const activeAdmins = get().getAdminCount();
      if (activeAdmins <= 1) {
        throw new Error("La organización debe tener al menos un Administrador activo.");
      }
    }

    set((state) => ({
      users: state.users.map(u => u.id === id ? { ...u, ...updates } : u)
    }));

    try {
      await usersAPI.update(id, updates);
    } catch (error) {
      console.error('Error updating user in API:', error);
    }
  },

  addUser: async (user, requestedBy) => {
    if (user.profileId === 'sys-admin') {
      const canAssignAdmin = requestedBy.isAdmin || requestedBy.permissions?.users?.assign_admin;
      if (!canAssignAdmin) {
        throw new Error("Solo un Administrador puede asignar este perfil.");
      }
    }

    const tempId = `user-${Date.now()}`;
    const newUser = {
      ...user,
      id: tempId,
      name: user.email.split('@')[0],
    } as User;

    set((state) => ({
      users: [...state.users, newUser]
    }));

    try {
      const savedUser = await usersAPI.create({
        name: user.email.split('@')[0],
        email: user.email,
        password: 'temp123',
        profileId: user.profileId,
        status: user.status || 'pending',
        visibilityScope: user.visibilityScope || 'full',
        tags: user.tags || [],
        moduleAccessConfig: (user as any).accessConfig?.modules || []
      });
      
      set((state) => ({
        users: state.users.map(u => u.id === tempId ? { ...u, id: savedUser.id } : u)
      }));
    } catch (error) {
      console.error('Error creating user in API:', error);
    }
  },

  deleteUser: (id) => {
    set((state) => ({
      users: state.users.filter(u => u.id !== id)
    }));

    usersAPI.delete(id).catch(error => {
      console.error('Error deleting user in API:', error);
    });
  }
}));
