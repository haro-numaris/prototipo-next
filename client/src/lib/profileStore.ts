import { create } from 'zustand';
import { ModulePermission } from '../components/config/ProfilePermissions';

export interface ProfileData {
  id: string;
  name: string;
  description: string;
  type: 'system' | 'custom';
  status: 'active' | 'inactive';
  userCount: number;
  permissions: { [key: string]: ModulePermission };
  createdAt: string;
  createdBy?: string;
  modifiedAt?: string;
  modifiedBy?: string;
}

interface ProfileStore {
  profiles: ProfileData[];
  isLoading: boolean;
  isInitialized: boolean;
  fetchProfiles: () => Promise<void>;
  addProfile: (profile: Omit<ProfileData, 'id' | 'createdAt' | 'userCount'>) => Promise<string>;
  updateProfile: (id: string, updates: Partial<ProfileData>) => Promise<void>;
  deleteProfile: (id: string) => Promise<void>;
  toggleStatus: (id: string) => Promise<void>;
  duplicateProfile: (id: string) => Promise<string>;
  getProfile: (id: string) => ProfileData | undefined;
}

const INITIAL_PROFILES: ProfileData[] = [
  {
    id: 'sys-admin',
    name: 'Administrador',
    description: 'Control total sobre usuarios, activos y configuración de la cuenta. Acceso global automático.',
    type: 'system',
    status: 'active',
    userCount: 5,
    permissions: {},
    createdAt: '2022-12-31T00:00:00Z',
    createdBy: 'Sistema',
  },
  {
    id: 'sys-config',
    name: 'Configurador',
    description: 'Gestión de la inteligencia operativa: Reglas, Geocercas y Alertas. No puede borrar usuarios.',
    type: 'system',
    status: 'active',
    userCount: 8,
    permissions: {},
    createdAt: '2022-12-31T00:00:00Z',
    createdBy: 'Ana López',
  },
  {
    id: 'sys-operator',
    name: 'Operador',
    description: 'Monitoreo en tiempo real, gestión de alertas y bitácoras. Solo lectura en configuración.',
    type: 'system',
    status: 'active',
    userCount: 15,
    permissions: {},
    createdAt: '2022-12-31T00:00:00Z',
    createdBy: 'Ana López',
  },
  {
    id: 'sys-auditor',
    name: 'Auditor',
    description: 'Solo lectura de toda la plataforma para cumplimiento y reportes. Sin acciones de edición.',
    type: 'system',
    status: 'active',
    userCount: 2,
    permissions: {},
    createdAt: '2022-12-31T00:00:00Z',
    createdBy: 'Ana López',
  },
];

export const useProfileStore = create<ProfileStore>((set, get) => ({
  profiles: INITIAL_PROFILES,
  isLoading: false,
  isInitialized: false,
  
  fetchProfiles: async () => {
    if (get().isLoading) return;
    set({ isLoading: true });
    try {
      const response = await fetch('/api/profiles', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        if (data.length > 0) {
          set({ profiles: data, isInitialized: true });
        } else {
          set({ isInitialized: true });
        }
      }
    } catch (error) {
      console.error('Error fetching profiles:', error);
    } finally {
      set({ isLoading: false });
    }
  },
  
  addProfile: async (profile) => {
    const id = `custom-${Date.now()}`;
    const newProfile: ProfileData = {
      ...profile,
      id,
      userCount: 0,
      createdAt: new Date().toISOString(),
    };
    
    set((state) => ({
      profiles: [...state.profiles, newProfile]
    }));
    
    try {
      const response = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: profile.name,
          description: profile.description,
          type: profile.type,
          status: profile.status,
          permissions: profile.permissions || {}
        })
      });
      if (response.ok) {
        const savedProfile = await response.json();
        set((state) => ({
          profiles: state.profiles.map(p => p.id === id ? { ...p, id: savedProfile.id } : p)
        }));
        return savedProfile.id;
      }
    } catch (error) {
      console.error('Error creating profile:', error);
    }
    return id;
  },
  
  updateProfile: async (id, updates) => {
    set((state) => ({
      profiles: state.profiles.map(p => 
        p.id === id ? { ...p, ...updates } : p
      )
    }));
    
    try {
      await fetch(`/api/profiles/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(updates)
      });
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  },
  
  deleteProfile: async (id) => {
    set((state) => ({
      profiles: state.profiles.filter(p => p.id !== id)
    }));
    
    try {
      await fetch(`/api/profiles/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Error deleting profile:', error);
    }
  },
  
  toggleStatus: async (id) => {
    const profile = get().profiles.find(p => p.id === id);
    if (!profile) return;
    
    const newStatus = profile.status === 'active' ? 'inactive' : 'active';
    set((state) => ({
      profiles: state.profiles.map(p => 
        p.id === id ? { ...p, status: newStatus } : p
      )
    }));
    
    try {
      await fetch(`/api/profiles/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus })
      });
    } catch (error) {
      console.error('Error toggling profile status:', error);
    }
  },
  
  duplicateProfile: async (id) => {
    const profile = get().profiles.find(p => p.id === id);
    if (!profile) return '';
    
    const newId = `custom-${Date.now()}`;
    const duplicatedProfile: ProfileData = {
      ...profile,
      id: newId,
      name: `${profile.name} (copia)`,
      type: 'custom',
      userCount: 0,
      createdAt: new Date().toISOString(),
    };
    
    set((state) => ({
      profiles: [...state.profiles, duplicatedProfile]
    }));
    
    try {
      const response = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: duplicatedProfile.name,
          description: duplicatedProfile.description,
          type: 'custom',
          status: 'active',
          permissions: duplicatedProfile.permissions || {}
        })
      });
      if (response.ok) {
        const savedProfile = await response.json();
        set((state) => ({
          profiles: state.profiles.map(p => p.id === newId ? { ...p, id: savedProfile.id } : p)
        }));
        return savedProfile.id;
      }
    } catch (error) {
      console.error('Error duplicating profile:', error);
    }
    return newId;
  },
  
  getProfile: (id) => {
    return get().profiles.find(p => p.id === id);
  },
}));
