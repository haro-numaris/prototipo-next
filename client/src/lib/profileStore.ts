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
  addProfile: (profile: Omit<ProfileData, 'id' | 'createdAt' | 'userCount'>) => string;
  updateProfile: (id: string, updates: Partial<ProfileData>) => void;
  deleteProfile: (id: string) => void;
  toggleStatus: (id: string) => void;
  duplicateProfile: (id: string) => string;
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
  
  addProfile: (profile) => {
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
    return id;
  },
  
  updateProfile: (id, updates) => {
    set((state) => ({
      profiles: state.profiles.map(p => 
        p.id === id ? { ...p, ...updates } : p
      )
    }));
  },
  
  deleteProfile: (id) => {
    set((state) => ({
      profiles: state.profiles.filter(p => p.id !== id)
    }));
  },
  
  toggleStatus: (id) => {
    set((state) => ({
      profiles: state.profiles.map(p => 
        p.id === id ? { ...p, status: p.status === 'active' ? 'inactive' : 'active' } : p
      )
    }));
  },
  
  duplicateProfile: (id) => {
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
    return newId;
  },
  
  getProfile: (id) => {
    return get().profiles.find(p => p.id === id);
  },
}));
