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
  restrictionsByModule?: { [key: string]: { tags: string[]; records: string[]; accessType?: string } };
}

interface ScopesStore {
  scopes: Scope[];
  isLoading: boolean;
  isInitialized: boolean;
  fetchScopes: () => Promise<void>;
  addScope: (scope: Omit<Scope, 'id' | 'createdAt' | 'createdBy'>) => Promise<string>;
  updateScope: (id: string, scope: Partial<Scope>) => Promise<void>;
  deleteScope: (id: string) => Promise<void>;
}

const getInitialScopes = (): Scope[] => INITIAL_DATA.scopes.map((s, i) => ({
  ...s,
  strategy: (s.strategy || 'inclusion') as 'inclusion' | 'exclusion',
  createdAt: '2023-11-15T10:00:00Z',
  createdBy: 'Ana López',
  modifiedAt: i === 0 ? '2024-01-10T14:30:00Z' : undefined,
  modifiedBy: i === 0 ? 'Carlos Mendez' : undefined,
  userCount: [3, 5, 2, 8, 1][i] || 0,
  status: 'active' as const
}));

export const useScopesStore = create<ScopesStore>((set, get) => ({
  scopes: getInitialScopes(),
  isLoading: false,
  isInitialized: false,
  
  fetchScopes: async () => {
    if (get().isLoading) return;
    set({ isLoading: true });
    try {
      const response = await fetch('/api/access-scopes', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        if (data.length > 0) {
          const formattedScopes = data.map((s: any) => {
            // Convert modules array to restrictionsByModule object
            const restrictionsByModule: { [key: string]: { tags: string[]; records: string[]; accessType?: string } } = {};
            if (s.modules && Array.isArray(s.modules)) {
              s.modules.forEach((m: any) => {
                if (m.moduleKey) {
                  restrictionsByModule[m.moduleKey] = {
                    tags: m.tags || [],
                    records: m.records || [],
                    accessType: m.accessType || 'show_selected'
                  };
                }
              });
            }
            return {
              ...s,
              strategy: s.strategy || 'inclusion',
              tags: s.tags || [],
              status: 'active' as const,
              userCount: s.userCount || 0,
              restrictionsByModule
            };
          });
          set({ scopes: formattedScopes, isInitialized: true });
        } else {
          set({ isInitialized: true });
        }
      }
    } catch (error) {
      console.error('Error fetching scopes:', error);
    } finally {
      set({ isLoading: false });
    }
  },
  
  addScope: async (scopeData) => {
    const tempId = String(Date.now());
    const newScope: Scope = {
      ...scopeData,
      id: tempId,
      createdAt: new Date().toISOString(),
      createdBy: 'Ana López',
      status: 'active' as const
    };
    
    set((state) => ({
      scopes: [...state.scopes, newScope]
    }));
    
    try {
      const response = await fetch('/api/access-scopes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: scopeData.name,
          description: scopeData.description || '',
          type: 'limit',
          strategy: scopeData.strategy || 'inclusion',
          tags: scopeData.tags || [],
          modules: scopeData.restrictionsByModule ? Object.entries(scopeData.restrictionsByModule).map(([key, val]) => ({
            moduleKey: key,
            ...val
          })) : [],
          color: scopeData.color
        })
      });
      if (response.ok) {
        const savedScope = await response.json();
        set((state) => ({
          scopes: state.scopes.map(s => s.id === tempId ? { ...s, id: savedScope.id } : s)
        }));
        return savedScope.id;
      }
    } catch (error) {
      console.error('Error creating scope:', error);
    }
    return tempId;
  },
  
  updateScope: async (id, scopeData) => {
    set((state) => ({
      scopes: state.scopes.map(s => s.id === id ? { ...s, ...scopeData } : s)
    }));
    
    try {
      await fetch(`/api/access-scopes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: scopeData.name,
          description: scopeData.description,
          strategy: scopeData.strategy,
          tags: scopeData.tags,
          modules: scopeData.restrictionsByModule ? Object.entries(scopeData.restrictionsByModule).map(([key, val]) => ({
            moduleKey: key,
            ...val
          })) : undefined,
          color: scopeData.color
        })
      });
    } catch (error) {
      console.error('Error updating scope:', error);
    }
  },
  
  deleteScope: async (id) => {
    set((state) => ({
      scopes: state.scopes.filter(s => s.id !== id)
    }));
    
    try {
      await fetch(`/api/access-scopes/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Error deleting scope:', error);
    }
  }
}));
