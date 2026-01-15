import { create } from 'zustand';

// --- TYPES ---

export type PermissionLevel = 'none' | 'read' | 'read_write' | 'full';

export interface Permission {
  // Keeping this for backward compatibility if needed, but new system uses string keys
  // For the refactor, we might want to change this to string[] or keep it flexible
  module?: string;
  enabled?: boolean;
  level?: PermissionLevel;
  actions?: any;
}

export type ProfileType = 'system' | 'custom';

export interface Profile {
  id: string;
  name: string;
  description: string;
  type: ProfileType;
  status: 'active' | 'inactive';
  userCount: number;
  permissions: any[]; // Changed to any[] to support both old structure (temporarily) and new string[] keys
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  profileId: string;
  status: 'active' | 'pending' | 'inactive' | 'expired';
  lastAccess: string;
  visibilityScope: 'full' | 'restricted';
  tags: string[]; // IDs of tags for visibility
  isOwner?: boolean;
  avatar?: string;
  isTemporary?: boolean;
  expiresAt?: string;
  temporaryReason?: string;
}

// --- MOCK DATA ---

// Helper to convert array of simple permission keys to the new complex structure (mocking it)
// In a real scenario, we'd migrate data. Here we just adapt the mock.
export const convertToNewPermissions = (simplePermissions: string[]) => {
    // This is a placeholder since the requirement is to use the new catalog structure
    // We will update the system profiles below to use a simpler structure compatible with the new form
    return [];
};

export const ORGANIZATION = {
  name: 'Empresa Demo S.A.',
  timezone: 'America/Mexico_City',
  logoUrl: 'https://via.placeholder.com/150',
};

// Updated System Profiles using the new structure concept (implicitly)
// The `permissions` field in Profile interface was `Permission[]`.
// We need to update the `Permission` interface or change how we store it.
// For the new requirement: "permissions: string[] (lista plana de keys)"
// We will update the Profile interface to reflect this change in the next step or assume
// we store keys as strings like "module:action".

const SYSTEM_PROFILES: Profile[] = [
  {
    id: 'sys-admin',
    name: 'Administrador',
    description: 'Control total sobre usuarios, activos y configuración de la cuenta. Acceso global automático.',
    type: 'system',
    status: 'active',
    userCount: 5,
    permissions: [], // Admin has full access logic override
    createdAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'sys-config',
    name: 'Configurador',
    description: 'Gestión de la inteligencia operativa: Reglas, Geocercas y Alertas. No puede borrar usuarios.',
    type: 'system',
    status: 'active',
    userCount: 8,
    permissions: [], // In new system, we'd list keys like ['rules:read', 'rules:create', ...]
    createdAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'sys-operator',
    name: 'Operador',
    description: 'Monitoreo en tiempo real, gestión de alertas y bitácoras. Solo lectura en configuración.',
    type: 'system',
    status: 'active',
    userCount: 15,
    permissions: [],
    createdAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'sys-auditor',
    name: 'Auditor',
    description: 'Solo lectura de toda la plataforma para cumplimiento y reportes. Sin acciones de edición.',
    type: 'system',
    status: 'active',
    userCount: 2,
    permissions: [],
    createdAt: '2023-01-01T00:00:00Z',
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
  // Distribute users among the 4 system profiles
  // 0-4: Admin (5 users)
  // 5-12: Config (8 users)
  // 13-27: Operator (15 users)
  // 28-29: Auditor (2 users)
  
  let profileId = 'sys-operator'; // Default
  // María González (index 1) is the Owner (isOwner flag, not a separate profile)
  if (i < 5) profileId = 'sys-admin';
  else if (i < 13) profileId = 'sys-config';
  else if (i < 28) profileId = 'sys-operator';
  else profileId = 'sys-auditor';

  // Determine status first
  const status = i % 5 === 0 ? 'inactive' : i % 7 === 0 ? 'pending' : 'active';
  
  // Pending users and some others (indices 5, 12, 22) without avatar
  const noAvatarIndices = [5, 12, 22];
  const avatar = (status === 'pending' || noAvatarIndices.includes(i)) ? undefined : `https://i.pravatar.cc/150?img=${(i % 70) + 1}`;

  return {
    id: `user-${i + 1}`,
    name: name,
    email: email,
    profileId: profileId,
    status: status as 'active' | 'pending' | 'inactive' | 'expired',
    lastAccess: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
    visibilityScope: i % 3 === 0 ? 'restricted' : 'full',
    tags: i % 3 === 0 ? ['Zona Norte', 'Flota Premium'].slice(0, Math.floor(Math.random() * 2) + 1) : [],
    isOwner: i === 1, // Set second user (active admin) as owner instead of first (inactive)
    avatar: avatar,
  };
});

// Add some temporary users for demo
const TEMP_USERS: User[] = [
  {
    id: 'temp-1',
    name: 'Soporte Técnico Ext.',
    email: 'soporte.externo@proveedor.com',
    profileId: 'sys-operator',
    status: 'active',
    lastAccess: new Date().toISOString(),
    visibilityScope: 'restricted',
    tags: ['Zona Norte'],
    isTemporary: true,
    expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
    temporaryReason: 'Soporte técnico - Ticket #4521'
  },
  {
    id: 'temp-2',
    name: 'Sergio Van Brofft',
    email: 's.vanbrofft@numaris.com',
    profileId: 'sys-auditor',
    status: 'active',
    lastAccess: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    visibilityScope: 'full',
    tags: [],
    isTemporary: true,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
    temporaryReason: 'Auditoría Q1 2026',
    avatar: '/sergio-avatar.png'
  },
  {
    id: 'temp-3',
    name: 'Consultor GPS',
    email: 'consultor@gps-solutions.com',
    profileId: 'sys-config',
    status: 'expired',
    lastAccess: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    visibilityScope: 'restricted',
    tags: ['Flota Premium'],
    isTemporary: true,
    expiresAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // Expired 2 days ago
    temporaryReason: 'Configuración de dispositivos'
  }
];

// Combine regular and temporary users
const ALL_USERS = [...MOCK_USERS, ...TEMP_USERS];

// --- STORE (using vanilla React state/context in the app, but exporting data here) ---
// For a simple mock, we can just export these arrays and let the components manage state 
// or use a simple custom hook/store. Since the requirement says "Estado local con hooks (useState/useMemo)", 
// I will not install Zustand/Redux. I'll just provide the initial data here.

export const SCOPES = [
  { 
    id: '2', 
    name: 'Zona Norte', 
    description: 'Limitado a unidades y operaciones en la región norte.',
    strategy: 'inclusion',
    tags: ['Zona Norte'],
    color: '#1890ff'
  },
  { 
    id: '3', 
    name: 'Flota Premium', 
    description: 'Acceso exclusivo a vehículos de gama alta.',
    strategy: 'inclusion',
    tags: ['Flota Premium'],
    color: '#722ed1'
  },
  {
    id: '4',
    name: 'Sin Ventas',
    description: 'Acceso global excepto departamento de ventas.',
    strategy: 'exclusion',
    tags: ['Ventas'],
    color: '#faad14'
  }
];

export const INITIAL_DATA = {
  profiles: [...SYSTEM_PROFILES],
  users: ALL_USERS,
  tags: ['Zona Norte', 'Zona Sur', 'Flota Premium', 'Transporte Pesado', 'Ventas', 'Logística'],
  scopes: SCOPES
};

export const MODULES_V2 = [
  { 
    key: 'users', 
    label: 'Usuarios',
    actions: [
      { label: 'Leer', value: 'read' },
      { label: 'Invitar/Crear', value: 'create' },
      { label: 'Editar', value: 'update' },
      { label: 'Desactivar', value: 'deactivate' },
      { label: 'Asignar Perfil', value: 'assign_profile' },
      { label: 'Configurar Acceso', value: 'config_scope' },
    ]
  },
  { 
    key: 'units_devices', 
    label: 'Unidades / Dispositivos',
    actions: [
      { label: 'Leer', value: 'read' },
      { label: 'Crear', value: 'create' },
      { label: 'Editar', value: 'update' },
      { label: 'Eliminar', value: 'delete' },
      { label: 'Ver Etiquetas', value: 'view_tags' },
      { label: 'Ver Notas', value: 'view_notes' },
      { label: 'Ver Sensores', value: 'view_sensors' },
      { label: 'Ejecutar Comandos', value: 'exec_commands' },
    ]
  },
  { 
    key: 'rules_zones', 
    label: 'Reglas / Zonas / Domicilios',
    actions: [
      { label: 'Leer', value: 'read' },
      { label: 'Crear', value: 'create' },
      { label: 'Editar', value: 'update' },
      { label: 'Eliminar', value: 'delete' },
      { label: 'Activar/Desactivar', value: 'toggle_active' },
      { label: 'Ver Etiquetas', value: 'view_tags' },
    ]
  },
  { 
    key: 'events_monitoring', 
    label: 'Eventos / Monitoreo',
    actions: [
      { label: 'Leer', value: 'read' },
      { label: 'Cambiar Estado', value: 'change_status' },
      { label: 'Cambiar Prioridad', value: 'change_priority' },
      { label: 'Ver Etiquetas', value: 'view_tags' },
      { label: 'Ver Notas', value: 'view_notes' },
    ]
  },
  { 
    key: 'reports_templates', 
    label: 'Reportes / Plantillas',
    actions: [
      { label: 'Leer', value: 'read' },
      { label: 'Generar', value: 'generate' },
      { label: 'Exportar', value: 'export' },
      { label: 'Guardar Plantilla', value: 'save_template' },
      { label: 'Ver Etiquetas', value: 'view_tags' },
    ]
  },
];

export const GOVERNANCE_MODULES = [
  {
    key: 'gov_tags',
    label: 'Etiquetas',
    actions: [
      { label: 'Leer Catálogo', value: 'read_catalog' },
      { label: 'Crear', value: 'create' },
      { label: 'Editar', value: 'update' },
      { label: 'Eliminar', value: 'delete' },
      { label: 'Asignar', value: 'assign' },
    ]
  },
  {
    key: 'gov_commands',
    label: 'Comandos',
    actions: [
      { label: 'Leer Catálogo', value: 'read_catalog' },
      { label: 'Crear Plantilla', value: 'create_template' },
      { label: 'Editar Plantilla', value: 'update_template' },
      { label: 'Autorizar Ejecución', value: 'authorize_exec' },
    ]
  },
  {
    key: 'gov_notes',
    label: 'Notas',
    actions: [
      { label: 'Leer Global', value: 'read_global' },
      { label: 'Crear', value: 'create' },
      { label: 'Editar Propias', value: 'edit_own' },
      { label: 'Eliminar Propias', value: 'delete_own' },
    ]
  },
];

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
