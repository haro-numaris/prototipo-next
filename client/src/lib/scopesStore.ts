import { create } from 'zustand';
import { INITIAL_DATA } from './mockData';

interface Scope {
  id: string;
  name: string;
  description: string;
  strategy: 'inclusion' | 'exclusion';
  tags: string[];
  tagsByModule?: { name: string; module: string }[];
  color: string;
  createdAt?: string;
  createdBy?: string;
  status?: 'active' | 'inactive';
}

interface ScopesStore {
  scopes: Scope[];
  addScope: (scope: Omit<Scope, 'id' | 'createdAt' | 'createdBy'>) => void;
  updateScope: (id: string, scope: Partial<Scope>) => void;
  deleteScope: (id: string) => void;
}

export const useScopesStore = create<ScopesStore>((set) => ({
  scopes: INITIAL_DATA.scopes.map(s => ({
    ...s,
    createdAt: '2023-11-15T10:00:00Z',
    createdBy: 'Admin Sistema',
    status: 'active' as const
  })),
  addScope: (scopeData) => set((state) => ({
    scopes: [...state.scopes, {
      ...scopeData,
      id: String(Date.now()),
      createdAt: new Date().toISOString(),
      createdBy: 'Admin Sistema',
      status: 'active' as const
    }]
  })),
  updateScope: (id, scopeData) => set((state) => ({
    scopes: state.scopes.map(s => s.id === id ? { ...s, ...scopeData } : s)
  })),
  deleteScope: (id) => set((state) => ({
    scopes: state.scopes.filter(s => s.id !== id)
  }))
}));
