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
  modifiedAt?: string;
  modifiedBy?: string;
  userCount?: number;
  status?: 'active' | 'inactive';
}

interface ScopesStore {
  scopes: Scope[];
  addScope: (scope: Omit<Scope, 'id' | 'createdAt' | 'createdBy'>) => void;
  updateScope: (id: string, scope: Partial<Scope>) => void;
  deleteScope: (id: string) => void;
}

export const useScopesStore = create<ScopesStore>((set) => ({
  scopes: INITIAL_DATA.scopes.map((s, i) => ({
    ...s,
    createdAt: '2023-11-15T10:00:00Z',
    createdBy: 'Ana López',
    modifiedAt: i === 0 ? '2024-01-10T14:30:00Z' : undefined,
    modifiedBy: i === 0 ? 'Carlos Mendez' : undefined,
    userCount: [3, 5, 2, 8, 1][i] || 0,
    status: 'active' as const
  })),
  addScope: (scopeData) => set((state) => ({
    scopes: [...state.scopes, {
      ...scopeData,
      id: String(Date.now()),
      createdAt: new Date().toISOString(),
      createdBy: 'Ana López',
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
