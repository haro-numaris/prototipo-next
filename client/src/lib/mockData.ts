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

export interface ModuleAccessConfig {
  moduleKey: string;
  tags: string[];
  records: string[];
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
  isOwner?: boolean;
  avatar?: string;
  moduleAccessConfig?: ModuleAccessConfig[];
}

// --- MOCK DATA ---

export const ORGANIZATION = {
  name: 'Empresa Demo S.A.',
  timezone: 'America/Mexico_City',
  logoUrl: 'https://via.placeholder.com/150',
};

const SYSTEM_PROFILES: Profile[] = [
  {
    id: 'sys-owner',
    name: 'Owner',
    description: 'Dueño de la cuenta. Acceso total e irrestricto.',
    type: 'system',
    status: 'active',
    userCount: 1,
    permissions: [],
    createdAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'sys-admin',
    name: 'Administrador',
    description: 'Control total sobre usuarios, activos y configuración de la cuenta. Acceso global automático.',
    type: 'system',
    status: 'active',
    userCount: 5,
    permissions: [], // Implies full access in logic
    createdAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'sys-config',
    name: 'Configurador',
    description: 'Gestión de la inteligencia operativa: Reglas, Geocercas y Alertas. No puede borrar usuarios.',
    type: 'system',
    status: 'active',
    userCount: 8,
    permissions: [],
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
  // Ana López (index 3) is the Owner
  if (i === 3) profileId = 'sys-admin';
  else if (i < 5) profileId = 'sys-admin';
  else if (i < 13) profileId = 'sys-config';
  else if (i < 28) profileId = 'sys-operator';
  else profileId = 'sys-auditor';

  // Determine status first
  const status = i % 5 === 0 ? 'inactive' : i % 7 === 0 ? 'pending' : 'active';
  
  // Pending users and some others (indices 5, 12, 22) without avatar
  const noAvatarIndices = [5, 12, 22];
  const avatar = (status === 'pending' || noAvatarIndices.includes(i)) ? undefined : `https://i.pravatar.cc/150?img=${(i % 70) + 1}`;

  // Visibility scope based on profile:
  // - Admins (i < 5) always have full access
  // - Configurators (5-12) mostly full, some restricted
  // - Operators (13-27) some have restrictions based on zone
  // - Auditors (28-29) have full read access
  let visibilityScope: 'full' | 'restricted' = 'full';
  let tags: string[] = [];
  
  if (profileId === 'sys-operator') {
    // Some operators are restricted to specific zones - use existing scope tags
    if (i === 15 || i === 18) {
      visibilityScope = 'restricted';
      tags = ['Zona Norte']; // Matches "Zona Norte" scope
    } else if (i === 16 || i === 20) {
      visibilityScope = 'restricted';
      tags = ['Flota Premium']; // Matches "Flota Premium" scope
    } else if (i === 24) {
      visibilityScope = 'restricted';
      tags = ['Zona Sur']; // Matches "Zona Sur" scope
    }
  } else if (profileId === 'sys-config') {
    // A few configurators have zone restrictions
    if (i === 8) {
      visibilityScope = 'restricted';
      tags = ['Zona Norte']; // Matches "Zona Norte" scope
    } else if (i === 11) {
      visibilityScope = 'restricted';
      tags = ['Ventas']; // Matches "Ventas" scope
    }
  }

  return {
    id: `user-${i + 1}`,
    name: name,
    email: email,
    profileId: profileId,
    status: status as 'active' | 'pending' | 'inactive' | 'expired',
    lastAccess: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
    visibilityScope: visibilityScope,
    tags: tags,
    isOwner: i === 3, // Ana Lopez is Owner
    avatar: avatar,
  };
});

// Combine regular and temporary users
const ALL_USERS = [...MOCK_USERS];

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
    modules: [
      { moduleKey: 'units', tags: ['Zona Norte'], records: [] },
      { moduleKey: 'zones', tags: ['Zona Norte'], records: [] }
    ],
    color: '#1890ff',
    restrictionsByModule: {
      units: { tags: ['Zona Norte'], records: [], accessType: 'show_selected' as const },
      zones: { tags: ['Zona Norte'], records: [], accessType: 'show_selected' as const }
    }
  },
  { 
    id: '3', 
    name: 'Flota Premium', 
    description: 'Acceso exclusivo a vehículos de gama alta.',
    strategy: 'inclusion',
    tags: ['Flota Premium'],
    modules: [{ moduleKey: 'units', tags: ['Flota Premium'], records: ['unit-1', 'unit-2'] }],
    color: '#722ed1',
    restrictionsByModule: {
      units: { tags: ['Flota Premium'], records: ['unit-1', 'unit-2'], accessType: 'show_selected' as const }
    }
  },
  {
    id: '4',
    name: 'Ventas',
    description: 'Acceso global excepto departamento de ventas.',
    strategy: 'exclusion',
    tags: ['Ventas'],
    modules: [{ moduleKey: 'events', tags: ['Ventas'], records: [] }],
    color: '#faad14',
    restrictionsByModule: {
      events: { tags: ['Ventas'], records: [], accessType: 'show_selected' as const }
    }
  },
  {
    id: '5',
    name: 'Zona Sur',
    description: 'Limitado a unidades y operaciones en la región sur.',
    strategy: 'inclusion',
    tags: ['Zona Sur'],
    modules: [{ moduleKey: 'units', tags: ['Zona Sur'], records: [] }, { moduleKey: 'zones', tags: ['Zona Sur'], records: [] }],
    color: '#1890ff',
    restrictionsByModule: {
      units: { tags: ['Zona Sur'], records: [], accessType: 'show_selected' as const },
      zones: { tags: ['Zona Sur'], records: [], accessType: 'show_selected' as const }
    }
  },
  {
    id: '6',
    name: 'Transporte Pesado',
    description: 'Acceso a unidades de transporte de carga pesada.',
    strategy: 'inclusion',
    tags: ['Transporte Pesado'],
    modules: [{ moduleKey: 'units', tags: ['Transporte Pesado'], records: [] }],
    color: '#722ed1',
    restrictionsByModule: {
      units: { tags: ['Transporte Pesado'], records: [], accessType: 'show_selected' as const }
    }
  },
  {
    id: '7',
    name: 'Logística',
    description: 'Acceso a módulos y datos de logística.',
    strategy: 'inclusion',
    tags: ['Logística'],
    modules: [{ moduleKey: 'reports', tags: ['Logística'], records: [] }, { moduleKey: 'commands', tags: ['Logística'], records: [] }],
    color: '#52c41a',
    restrictionsByModule: {
      reports: { tags: ['Logística'], records: [], accessType: 'show_selected' as const },
      commands: { tags: ['Logística'], records: [], accessType: 'show_selected' as const }
    }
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
  { key: 'units', label: 'Unidades' },
  { key: 'zones', label: 'Zonas' },
  { key: 'events', label: 'Eventos' },
  { key: 'rules', label: 'Reglas' },
  { key: 'reports', label: 'Reportes' },
  { key: 'devices', label: 'Dispositivos' },
  { key: 'commands', label: 'Comandos' },
];

export const FUNCTIONALITIES = [
  { key: 'tags', label: 'Etiquetas' },
  { key: 'notes', label: 'Notas' },
  { key: 'commands', label: 'Comandos' },
];
