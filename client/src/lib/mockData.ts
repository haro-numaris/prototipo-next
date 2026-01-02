import { create } from 'zustand';

// --- TYPES ---

export type PermissionLevel = 'none' | 'read' | 'read_write' | 'full';

export interface Permission {
  module: string;
  enabled: boolean;
  level: PermissionLevel;
  actions: {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
    [key: string]: boolean; // For custom actions like "export", "approve"
  };
}

export type ProfileType = 'system' | 'custom';

export interface Profile {
  id: string;
  name: string;
  description: string;
  type: ProfileType;
  status: 'active' | 'inactive';
  userCount: number;
  permissions: Permission[]; // simplified for mock
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  profileId: string;
  status: 'active' | 'pending' | 'inactive';
  lastAccess: string;
  visibilityScope: 'full' | 'restricted';
  tags: string[]; // IDs of tags for visibility
}

// --- MOCK DATA ---

const SYSTEM_PROFILES: Profile[] = [
  {
    id: 'sys-admin',
    name: 'Administrador',
    description: 'Control total sobre usuarios y activos. Acceso total automático.',
    type: 'system',
    status: 'active',
    userCount: 5,
    permissions: [], // Implies full access in logic
    createdAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'sys-config',
    name: 'Configurador',
    description: 'Puede crear/editar Reglas, Zonas y Alertas. No puede borrar usuarios.',
    type: 'system',
    status: 'active',
    userCount: 12,
    permissions: [],
    createdAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'sys-operator',
    name: 'Operador',
    description: 'Monitoreo en tiempo real, bitácora. Solo lectura en configuración.',
    type: 'system',
    status: 'active',
    userCount: 42,
    permissions: [],
    createdAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'sys-auditor',
    name: 'Auditor',
    description: 'Solo lectura de toda la plataforma + generar reportes.',
    type: 'system',
    status: 'active',
    userCount: 3,
    permissions: [],
    createdAt: '2023-01-01T00:00:00Z',
  },
];

const CUSTOM_PROFILES: Profile[] = [
  {
    id: 'cust-1',
    name: 'Gerente de Flota',
    description: 'Acceso a reportes y monitoreo, sin configuración de dispositivos.',
    type: 'custom',
    status: 'active',
    userCount: 8,
    permissions: [],
    createdAt: '2023-05-10T00:00:00Z',
  },
  {
    id: 'cust-2',
    name: 'Supervisor de Turno',
    description: 'Monitoreo y gestión de eventos básicos.',
    type: 'custom',
    status: 'active',
    userCount: 15,
    permissions: [],
    createdAt: '2023-06-15T00:00:00Z',
  },
  {
    id: 'cust-3',
    name: 'Técnico Instalador',
    description: 'Acceso a configuración de dispositivos únicamente.',
    type: 'custom',
    status: 'inactive',
    userCount: 0,
    permissions: [],
    createdAt: '2023-08-20T00:00:00Z',
  },
];

// List of realistic names
const USER_NAMES = [
  "Juan Pérez", "María González", "Carlos Rodríguez", "Ana López", "Luis Martínez",
  "Elena Sánchez", "Miguel Ramírez", "Isabel Torres", "Francisco Flores", "Carmen Rivera",
  "David Gómez", "Laura Díaz", "José Reyes", "Patricia Morales", "Manuel Cruz",
  "Sofia Ortiz", "Pedro Gutierrez", "Teresa Ruiz", "Antonio Chavez", "Veronica Ramos",
  "Jorge Castillo", "Natalia Jimenez", "Ricardo Romero", "Daniela Vazquez", "Eduardo Mendoza",
  "Fernanda Castro", "Roberto Vargas", "Lucia Medina", "Alejandro Silva", "Gloria Rojas"
];

// Helper to clean string for email
const normalizeString = (str: string) => {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, '.');
};

const MOCK_USERS: User[] = USER_NAMES.map((name, i) => {
  const email = `${normalizeString(name)}@empresa.com`;
  return {
    id: `user-${i + 1}`,
    name: name,
    email: email,
    profileId: i < 5 ? 'sys-admin' : i < 10 ? 'sys-operator' : i < 15 ? 'cust-1' : 'sys-config',
    status: i % 5 === 0 ? 'inactive' : i % 7 === 0 ? 'pending' : 'active',
    lastAccess: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
    visibilityScope: i % 3 === 0 ? 'restricted' : 'full',
    tags: i % 3 === 0 ? ['Zona Norte', 'Flota Premium'].slice(0, Math.floor(Math.random() * 2) + 1) : [],
  };
});

// --- STORE (using vanilla React state/context in the app, but exporting data here) ---
// For a simple mock, we can just export these arrays and let the components manage state 
// or use a simple custom hook/store. Since the requirement says "Estado local con hooks (useState/useMemo)", 
// I will not install Zustand/Redux. I'll just provide the initial data here.

export const INITIAL_DATA = {
  profiles: [...SYSTEM_PROFILES, ...CUSTOM_PROFILES],
  users: MOCK_USERS,
  tags: ['Zona Norte', 'Zona Sur', 'Flota Premium', 'Transporte Pesado', 'Ventas', 'Logística'],
};

export const MODULES = [
  { key: 'monitoring', label: 'Monitoreo' },
  { key: 'units', label: 'Unidades' },
  { key: 'devices', label: 'Dispositivos' },
  { key: 'zones', label: 'Zonas' },
  { key: 'events', label: 'Eventos' },
  { key: 'reports', label: 'Reportes' },
  { key: 'rules', label: 'Reglas' },
  { key: 'addresses', label: 'Domicilios' },
  { key: 'templates', label: 'Plantillas' },
  { key: 'users', label: 'Usuarios' },
  { key: 'logs', label: 'Logs' },
];

export const FUNCTIONALITIES = [
  { key: 'tags', label: 'Etiquetas' },
  { key: 'notes', label: 'Notas' },
  { key: 'commands', label: 'Comandos' },
];
