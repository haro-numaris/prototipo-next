import { create } from 'zustand';

export type SessionStatus = 'requested' | 'active' | 'ended' | 'expired' | 'cancelled';

export interface SessionLog {
  id: string;
  type: 'created' | 'assigned' | 'extended' | 'ended' | 'expired' | 'action';
  message: string;
  timestamp: string;
  user?: string;
}

export interface SessionChange {
  id: string;
  entity: string;
  field: string;
  before: string;
  after: string;
  timestamp: string;
}

const CATEGORY_PREFIXES: Record<string, string> = {
  'Incidencia': 'INC',
  'Configuración': 'CFG',
  'Datos': 'DAT',
  'Reportes': 'REP',
  'Otro': 'OTR'
};

export interface SupportSession {
  id: string;
  sessionCode: string;
  status: SessionStatus;
  category: string;
  description: string;
  reference?: string;
  profileId: string;
  profileName: string;
  accessRules: {
    allowed: string[];
    restricted: string[];
  };
  createdBy: string;
  createdAt: string;
  expiresAt: string;
  invitedEmail?: string;
  attendedBy?: string;
  startedAt?: string;
  endedAt?: string;
  logs: SessionLog[];
  changes: SessionChange[];
}

interface SupportSessionsStore {
  sessions: SupportSession[];
  addSession: (session: Omit<SupportSession, 'id' | 'createdAt' | 'logs' | 'changes' | 'sessionCode'>) => string;
  updateSession: (id: string, data: Partial<SupportSession>) => void;
  addLog: (sessionId: string, log: Omit<SessionLog, 'id' | 'timestamp'>) => void;
  getActiveSession: () => SupportSession | undefined;
}

const MOCK_SESSIONS: SupportSession[] = [
  {
    id: '1',
    sessionCode: 'INC-001',
    status: 'active',
    category: 'Incidencia',
    description: 'Problema con la sincronización de dispositivos GPS en la flota norte.',
    reference: 'TKT-2024-0891',
    profileId: 'sys-operator',
    profileName: 'Operador',
    accessRules: {
      allowed: ['Zona Norte', 'Flota Premium'],
      restricted: []
    },
    createdBy: 'Carlos Mendoza',
    createdAt: '2026-01-12T06:30:00Z',
    expiresAt: '2026-01-12T14:30:00Z',
    attendedBy: 'Agente Numaris #12',
    startedAt: '2026-01-12T06:45:00Z',
    logs: [
      { id: '1', type: 'created', message: 'Ticket de soporte creado', timestamp: '2026-01-12T06:30:00Z', user: 'Carlos Mendoza' },
      { id: '2', type: 'assigned', message: 'Ticket asignado a Agente Numaris #12', timestamp: '2026-01-12T06:45:00Z' },
      { id: '3', type: 'action', message: 'Vio listado de Unidades', timestamp: '2026-01-12T06:50:00Z', user: 'Agente Numaris #12' },
      { id: '4', type: 'action', message: 'Editó configuración de Camión 001', timestamp: '2026-01-12T07:05:00Z', user: 'Agente Numaris #12' },
    ],
    changes: [
      { id: '1', entity: 'Unidad: Camión 001', field: 'intervalo_reporte', before: '60s', after: '30s', timestamp: '2026-01-12T07:05:00Z' },
      { id: '2', entity: 'Dispositivo: GPS-001', field: 'modo', before: 'eco', after: 'normal', timestamp: '2026-01-12T07:10:00Z' },
    ]
  },
  {
    id: '2',
    sessionCode: 'CFG-001',
    status: 'ended',
    category: 'Configuración',
    description: 'Ayuda para configurar nuevas geocercas en zona sur.',
    profileId: 'sys-config',
    profileName: 'Configurador',
    accessRules: {
      allowed: [],
      restricted: ['Sin Ventas']
    },
    createdBy: 'María García',
    createdAt: '2026-01-10T10:00:00Z',
    expiresAt: '2026-01-10T18:00:00Z',
    attendedBy: 'Agente Numaris #8',
    startedAt: '2026-01-10T10:30:00Z',
    endedAt: '2026-01-10T15:45:00Z',
    logs: [
      { id: '1', type: 'created', message: 'Ticket de soporte creado', timestamp: '2026-01-10T10:00:00Z', user: 'María García' },
      { id: '2', type: 'assigned', message: 'Ticket asignado a Agente Numaris #8', timestamp: '2026-01-10T10:30:00Z' },
      { id: '3', type: 'ended', message: 'Ticket finalizado por el administrador', timestamp: '2026-01-10T15:45:00Z', user: 'María García' },
    ],
    changes: []
  },
  {
    id: '3',
    sessionCode: 'REP-001',
    status: 'requested',
    category: 'Reportes',
    description: 'Necesito ayuda para generar reporte personalizado de consumo de combustible.',
    reference: 'TKT-2024-0905',
    profileId: 'sys-auditor',
    profileName: 'Auditor',
    accessRules: {
      allowed: ['Zona Norte'],
      restricted: []
    },
    createdBy: 'Juan Pérez',
    createdAt: '2026-01-12T07:00:00Z',
    expiresAt: '2026-01-12T15:00:00Z',
    logs: [
      { id: '1', type: 'created', message: 'Ticket de soporte creado', timestamp: '2026-01-12T07:00:00Z', user: 'Juan Pérez' },
    ],
    changes: []
  },
  {
    id: '4',
    sessionCode: 'DAT-001',
    status: 'expired',
    category: 'Datos',
    description: 'Revisión de datos históricos de telemetría.',
    profileId: 'sys-operator',
    profileName: 'Operador',
    accessRules: {
      allowed: [],
      restricted: []
    },
    createdBy: 'Carlos Mendoza',
    createdAt: '2026-01-08T09:00:00Z',
    expiresAt: '2026-01-08T13:00:00Z',
    logs: [
      { id: '1', type: 'created', message: 'Ticket de soporte creado', timestamp: '2026-01-08T09:00:00Z', user: 'Carlos Mendoza' },
      { id: '2', type: 'expired', message: 'Ticket expirado automáticamente', timestamp: '2026-01-08T13:00:00Z' },
    ],
    changes: []
  }
];

export const useSupportSessionsStore = create<SupportSessionsStore>((set, get) => ({
  sessions: MOCK_SESSIONS,
  
  addSession: (sessionData) => {
    const id = String(Date.now());
    const prefix = CATEGORY_PREFIXES[sessionData.category] || 'OTR';
    const existingSessions = get().sessions;
    const sameTypeCount = existingSessions.filter(s => s.category === sessionData.category).length;
    const sequentialNumber = String(sameTypeCount + 1).padStart(3, '0');
    const sessionCode = `${prefix}-${sequentialNumber}`;
    
    const newSession: SupportSession = {
      ...sessionData,
      id,
      sessionCode,
      createdAt: new Date().toISOString(),
      logs: [
        {
          id: '1',
          type: 'created',
          message: 'Ticket de soporte creado',
          timestamp: new Date().toISOString(),
          user: sessionData.createdBy
        }
      ],
      changes: []
    };
    set((state) => ({
      sessions: [newSession, ...state.sessions]
    }));
    return id;
  },
  
  updateSession: (id, data) => {
    set((state) => ({
      sessions: state.sessions.map(s => s.id === id ? { ...s, ...data } : s)
    }));
  },
  
  addLog: (sessionId, logData) => {
    set((state) => ({
      sessions: state.sessions.map(s => {
        if (s.id === sessionId) {
          return {
            ...s,
            logs: [...s.logs, {
              ...logData,
              id: String(s.logs.length + 1),
              timestamp: new Date().toISOString()
            }]
          };
        }
        return s;
      })
    }));
  },
  
  getActiveSession: () => {
    return get().sessions.find(s => s.status === 'active' || s.status === 'requested');
  }
}));
