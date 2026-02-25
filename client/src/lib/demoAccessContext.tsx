import React, { createContext, useContext, useState, useMemo } from 'react';

export type FieldPermission = 'read_write' | 'read_only' | 'hidden';

export interface DemoProfile {
  key: string;
  label: string;
  modules: Record<string, boolean>;
  accessRules: Record<string, { mode: 'view_all' | 'hide_tags' | 'view_only_tags'; tags?: string[] }>;
  fieldPermissions: Record<string, Record<string, FieldPermission>>;
}

export const DEMO_PROFILES: Record<string, DemoProfile> = {
  admin: {
    key: 'admin',
    label: 'Admin',
    modules: {
      sys_units: true,
      sys_devices: true,
      sys_zones: true,
      conductores: true,
    },
    accessRules: {
      sys_units: { mode: 'view_all' },
      conductores: { mode: 'view_all' },
    },
    fieldPermissions: {},
  },
  operador: {
    key: 'operador',
    label: 'Operador',
    modules: {
      sys_units: true,
      sys_devices: true,
      sys_zones: true,
      conductores: true,
    },
    accessRules: {
      sys_units: { mode: 'view_all' },
      conductores: { mode: 'hide_tags', tags: ['VIP'] },
    },
    fieldPermissions: {
      conductores: {
        telefono: 'hidden',
        email: 'hidden',
      },
    },
  },
  viewer_unidades: {
    key: 'viewer_unidades',
    label: 'ViewerUnidades',
    modules: {
      sys_units: true,
      sys_devices: true,
      sys_zones: true,
      conductores: false,
    },
    accessRules: {
      sys_units: { mode: 'view_all' },
    },
    fieldPermissions: {},
  },
};

export interface DemoRecord {
  id: string;
  moduleId: string;
  name: string;
  tags: string[];
  values: Record<string, any>;
}

export const DEMO_CONDUCTORES: DemoRecord[] = [
  {
    id: 'conductor-a',
    moduleId: 'conductores',
    name: 'Conductor A — Carlos Méndez',
    tags: ['General'],
    values: {
      sys_name_id: 'Conductor A — Carlos Méndez',
      nombre: 'Carlos Méndez',
      telefono: '+52 55 1234 5678',
      email: 'carlos.mendez@empresa.com',
      licencia: 'LIC-2024-001',
      tipo_licencia: 'Federal',
    },
  },
  {
    id: 'conductor-b',
    moduleId: 'conductores',
    name: 'Conductor B — Ana Rivera',
    tags: ['VIP'],
    values: {
      sys_name_id: 'Conductor B — Ana Rivera',
      nombre: 'Ana Rivera',
      telefono: '+52 55 9876 5432',
      email: 'ana.rivera@empresa.com',
      licencia: 'LIC-2024-002',
      tipo_licencia: 'Federal',
    },
  },
];

export const DEMO_UNIT_CONDUCTORES_RELATION: Record<string, string[]> = {
  'unit-1': ['conductor-a', 'conductor-b'],
};

interface DemoAccessContextType {
  currentProfile: DemoProfile;
  setProfileKey: (key: string) => void;
  profileKey: string;
  canAccessModule: (moduleId: string) => boolean;
  getVisibleRecords: (moduleId: string, records: DemoRecord[]) => DemoRecord[];
  getFieldPermission: (moduleId: string, fieldKey: string) => FieldPermission;
  isFieldVisible: (moduleId: string, fieldKey: string) => boolean;
  isFieldEditable: (moduleId: string, fieldKey: string) => boolean;
}

const DemoAccessContext = createContext<DemoAccessContextType | undefined>(undefined);

export const DemoAccessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profileKey, setProfileKey] = useState<string>('admin');

  const currentProfile = useMemo(() => DEMO_PROFILES[profileKey] || DEMO_PROFILES.admin, [profileKey]);

  const canAccessModule = (moduleId: string): boolean => {
    return !!currentProfile.modules[moduleId];
  };

  const getVisibleRecords = (moduleId: string, records: DemoRecord[]): DemoRecord[] => {
    if (!canAccessModule(moduleId)) return [];
    const rule = currentProfile.accessRules[moduleId];
    if (!rule || rule.mode === 'view_all') return records;
    if (rule.mode === 'hide_tags' && rule.tags) {
      return records.filter(r => !r.tags.some(t => rule.tags!.includes(t)));
    }
    if (rule.mode === 'view_only_tags' && rule.tags) {
      return records.filter(r => r.tags.some(t => rule.tags!.includes(t)));
    }
    return records;
  };

  const getFieldPermission = (moduleId: string, fieldKey: string): FieldPermission => {
    const modulePerms = currentProfile.fieldPermissions[moduleId];
    if (!modulePerms) return 'read_write';
    return modulePerms[fieldKey] || 'read_write';
  };

  const isFieldVisible = (moduleId: string, fieldKey: string): boolean => {
    return getFieldPermission(moduleId, fieldKey) !== 'hidden';
  };

  const isFieldEditable = (moduleId: string, fieldKey: string): boolean => {
    return getFieldPermission(moduleId, fieldKey) === 'read_write';
  };

  const value = useMemo(() => ({
    currentProfile,
    setProfileKey,
    profileKey,
    canAccessModule,
    getVisibleRecords,
    getFieldPermission,
    isFieldVisible,
    isFieldEditable,
  }), [currentProfile, profileKey]);

  return (
    <DemoAccessContext.Provider value={value}>
      {children}
    </DemoAccessContext.Provider>
  );
};

export const useDemoAccess = () => {
  const ctx = useContext(DemoAccessContext);
  if (!ctx) throw new Error('useDemoAccess must be used within DemoAccessProvider');
  return ctx;
};
