import { create } from 'zustand';

export type TicketStatus = 'open' | 'waiting' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high';

export interface TicketMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  text: string;
  timestamp: string;
  data?: any; // For system events (e.g., reason, duration)
}

export interface ConsentState {
  status: 'read_only' | 'pending' | 'active' | 'expired';
  requestedBy?: string;
  reason?: string;
  duration?: number; // minutes
  areas?: string[];
  expiresAt?: string;
}

export interface SessionLog {
  id: string;
  type: 'created' | 'assigned' | 'extended' | 'ended' | 'expired' | 'action' | 'system';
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
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: string;
  description: string;
  profileId: string;
  profileName: string;
  accessRules: {
    allowed: string[];
    restricted: string[];
  };
  createdBy: string;
  createdAt: string;
  lastActivityAt: string;
  attendedBy?: string;
  endedAt?: string;
  messages: TicketMessage[];
  consent: ConsentState;
  logs: SessionLog[];
  changes: SessionChange[];
}

interface SupportSessionsStore {
  sessions: SupportSession[];
  addSession: (session: Omit<SupportSession, 'id' | 'createdAt' | 'logs' | 'changes' | 'sessionCode' | 'messages' | 'consent' | 'lastActivityAt'>) => string;
  updateSession: (id: string, data: Partial<SupportSession>) => void;
  addLog: (sessionId: string, log: Omit<SessionLog, 'id' | 'timestamp'>) => void;
  addMessage: (sessionId: string, message: Omit<TicketMessage, 'id' | 'timestamp'>) => void;
}

const MOCK_SESSIONS: SupportSession[] = [
  {
    id: '1',
    sessionCode: 'INC-001',
    subject: 'Fallo en sincronización GPS',
    status: 'open',
    priority: 'high',
    category: 'Incidencia',
    description: 'Problema con la sincronización de dispositivos GPS en la flota norte.',
    profileId: 'sys-operator',
    profileName: 'Soporte (solo lectura)',
    accessRules: {
      allowed: ['Zona Norte', 'Flota Premium'],
      restricted: []
    },
    createdBy: 'Carlos Mendoza',
    createdAt: '2026-01-12T06:30:00Z',
    lastActivityAt: '2026-01-12T07:15:00Z',
    attendedBy: 'Agente Numaris #12',
    messages: [
      { id: '1', sender: 'user', text: 'Hola, tengo problemas con los GPS de la flota norte.', timestamp: '2026-01-12T06:30:00Z' },
      { id: '2', sender: 'agent', text: 'Hola Carlos, entiendo. Voy a revisar la configuración.', timestamp: '2026-01-12T06:45:00Z' },
    ],
    consent: { status: 'read_only' },
    logs: [
      { id: '1', type: 'created', message: 'Ticket creado', timestamp: '2026-01-12T06:30:00Z', user: 'Carlos Mendoza' },
      { id: '2', type: 'assigned', message: 'Ticket asignado a Agente Numaris #12', timestamp: '2026-01-12T06:45:00Z' },
    ],
    changes: []
  },
  {
    id: '2',
    sessionCode: 'CFG-001',
    subject: 'Configuración de geocercas',
    status: 'resolved',
    priority: 'medium',
    category: 'Configuración',
    description: 'Ayuda para configurar nuevas geocercas en zona sur.',
    profileId: 'sys-config',
    profileName: 'Soporte (solo lectura)',
    accessRules: {
      allowed: [],
      restricted: ['Sin Ventas']
    },
    createdBy: 'María García',
    createdAt: '2026-01-10T10:00:00Z',
    lastActivityAt: '2026-01-10T15:45:00Z',
    attendedBy: 'Agente Numaris #8',
    messages: [],
    consent: { status: 'read_only' },
    logs: [],
    changes: []
  },
  {
    id: '3',
    sessionCode: 'REP-001',
    subject: 'Reporte de combustible',
    status: 'waiting',
    priority: 'low',
    category: 'Reportes',
    description: 'Necesito ayuda para generar reporte personalizado de consumo de combustible.',
    profileId: 'sys-auditor',
    profileName: 'Soporte (solo lectura)',
    accessRules: {
      allowed: ['Zona Norte'],
      restricted: []
    },
    createdBy: 'Juan Pérez',
    createdAt: '2026-01-12T07:00:00Z',
    lastActivityAt: '2026-01-12T07:00:00Z',
    messages: [],
    consent: { status: 'read_only' },
    logs: [],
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
      lastActivityAt: new Date().toISOString(),
      messages: [],
      consent: { status: 'read_only' },
      logs: [
        {
          id: '1',
          type: 'created',
          message: 'Ticket creado',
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

  addMessage: (sessionId, messageData) => {
    set((state) => ({
      sessions: state.sessions.map(s => {
        if (s.id === sessionId) {
          const now = new Date().toISOString();
          return {
            ...s,
            lastActivityAt: now,
            messages: [...s.messages, {
              ...messageData,
              id: String(s.messages.length + 1),
              timestamp: now
            }]
          };
        }
        return s;
      })
    }));
  }
}));
