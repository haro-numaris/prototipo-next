import { create } from 'zustand';

export type TicketStatus = 'open' | 'waiting' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';
export type ScopeType = 'org' | 'fleet' | 'units' | 'unknown';

export interface TicketMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  text: string;
  timestamp: string;
  data?: any;
}

export interface ConsentState {
  status: 'read_only' | 'pending' | 'active' | 'expired';
  requestedBy?: string;
  reason?: string;
  duration?: number;
  areas?: string[];
  expiresAt?: string;
}

export interface TempAccessConsent {
  enabled: boolean;
  status: 'pending' | 'active' | 'expired' | 'revoked';
  modules: string[];
  duration: number;
  note?: string;
  activatedAt?: string;
  expiresAt?: string;
  revokedAt?: string;
}

export interface TicketContext {
  fleetName?: string;
  selectedUnitIds?: string[];
  lastReportObserved?: string;
  reportType?: string;
  dateRangeStart?: string;
  dateRangeEnd?: string;
  errorMessage?: string;
  affectedZone?: string;
  expectedVsActual?: string;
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

export interface TicketImpact {
  scopeType: ScopeType;
  fleetName: string | null;
  thresholdMinutes: number;
  incidentType: string;
  affectedUnitsCount: number | null;
  affectedUnitIds: string[];
  lastReportAgoText: string;
  computedAt: string;
  explainer: string;
  unknown?: boolean;
}

export interface MockUnit {
  id: string;
  name: string;
  orgId: string;
  fleetName: string;
  deviceId: string;
  lastReportAt: string;
  status: 'active' | 'inactive' | 'alert';
}

const now = new Date();
const minutesAgo = (m: number) => new Date(now.getTime() - m * 60000).toISOString();

export const MOCK_UNITS: MockUnit[] = [
  { id: 'unit_01', name: 'Camión NRT-101', orgId: 'org-1', fleetName: 'Flota Norte', deviceId: 'dev-001', lastReportAt: minutesAgo(120), status: 'alert' },
  { id: 'unit_02', name: 'Camión NRT-102', orgId: 'org-1', fleetName: 'Flota Norte', deviceId: 'dev-002', lastReportAt: minutesAgo(90), status: 'alert' },
  { id: 'unit_03', name: 'Camión NRT-103', orgId: 'org-1', fleetName: 'Flota Norte', deviceId: 'dev-003', lastReportAt: minutesAgo(75), status: 'alert' },
  { id: 'unit_04', name: 'Camión NRT-104', orgId: 'org-1', fleetName: 'Flota Norte', deviceId: 'dev-004', lastReportAt: minutesAgo(30), status: 'active' },
  { id: 'unit_05', name: 'Camión NRT-105', orgId: 'org-1', fleetName: 'Flota Norte', deviceId: 'dev-005', lastReportAt: minutesAgo(150), status: 'alert' },
  { id: 'unit_06', name: 'Camión NRT-106', orgId: 'org-1', fleetName: 'Flota Norte', deviceId: 'dev-006', lastReportAt: minutesAgo(200), status: 'inactive' },
  { id: 'unit_07', name: 'Camión NRT-107', orgId: 'org-1', fleetName: 'Flota Norte', deviceId: 'dev-007', lastReportAt: minutesAgo(10), status: 'active' },
  { id: 'unit_08', name: 'Van SUR-201', orgId: 'org-1', fleetName: 'Flota Sur', deviceId: 'dev-008', lastReportAt: minutesAgo(5), status: 'active' },
  { id: 'unit_09', name: 'Van SUR-202', orgId: 'org-1', fleetName: 'Flota Sur', deviceId: 'dev-009', lastReportAt: minutesAgo(180), status: 'alert' },
  { id: 'unit_10', name: 'Van SUR-203', orgId: 'org-1', fleetName: 'Flota Sur', deviceId: 'dev-010', lastReportAt: minutesAgo(45), status: 'active' },
  { id: 'unit_11', name: 'Van SUR-204', orgId: 'org-1', fleetName: 'Flota Sur', deviceId: 'dev-011', lastReportAt: minutesAgo(95), status: 'alert' },
  { id: 'unit_12', name: 'Pickup CEN-301', orgId: 'org-1', fleetName: 'Flota Centro', deviceId: 'dev-012', lastReportAt: minutesAgo(15), status: 'active' },
  { id: 'unit_13', name: 'Pickup CEN-302', orgId: 'org-1', fleetName: 'Flota Centro', deviceId: 'dev-013', lastReportAt: minutesAgo(130), status: 'alert' },
  { id: 'unit_14', name: 'Pickup CEN-303', orgId: 'org-1', fleetName: 'Flota Centro', deviceId: 'dev-014', lastReportAt: minutesAgo(20), status: 'active' },
  { id: 'unit_15', name: 'Sedan PRE-401', orgId: 'org-1', fleetName: 'Flota Premium', deviceId: 'dev-015', lastReportAt: minutesAgo(300), status: 'inactive' },
  { id: 'unit_16', name: 'Sedan PRE-402', orgId: 'org-1', fleetName: 'Flota Premium', deviceId: 'dev-016', lastReportAt: minutesAgo(8), status: 'active' },
  { id: 'unit_17', name: 'Sedan PRE-403', orgId: 'org-1', fleetName: 'Flota Premium', deviceId: 'dev-017', lastReportAt: minutesAgo(65), status: 'alert' },
  { id: 'unit_18', name: 'Sedan PRE-404', orgId: 'org-1', fleetName: 'Flota Premium', deviceId: 'dev-018', lastReportAt: minutesAgo(110), status: 'alert' },
];

export const FLEET_NAMES = ['Flota Norte', 'Flota Sur', 'Flota Centro', 'Flota Premium'];

export const REPORT_TYPES = [
  'Resumen Diario',
  'Traslados y Paradas',
  'Última Ubicación',
  'Conectividad',
  'Condiciones',
  'Snapshot',
  'Otro',
];

export const MOCK_ZONES = [
  'Centro de distribución Norte',
  'Centro de distribución Sur',
  'Bodega Central',
  'Planta de producción',
  'Oficinas corporativas',
  'Ruta metropolitana',
];

export const INCIDENT_TYPES = [
  'Pérdida de comunicación',
  'Intermitencia / baja señal',
  'Datos incompletos',
  'Retraso/latencia',
  'Otro',
];

export const THRESHOLD_OPTIONS = [
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 60, label: '1 hora' },
  { value: 120, label: '2 horas' },
  { value: 360, label: '6 horas' },
  { value: 720, label: '12 horas' },
  { value: 1440, label: '24 horas' },
];

function formatAgo(minutes: number): string {
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours}h`;
  const days = Math.floor(hours / 24);
  return `hace ${days}d`;
}

export interface ComputeImpactParams {
  orgId: string;
  scopeType: ScopeType;
  fleetName?: string;
  unitIds?: string[];
  thresholdMinutes: number;
  incidentType: string;
}

export function computeImpact(params: ComputeImpactParams): TicketImpact {
  const { orgId, scopeType, fleetName, unitIds, thresholdMinutes, incidentType } = params;

  if (scopeType === 'unknown') {
    return {
      scopeType: 'unknown',
      fleetName: null,
      thresholdMinutes,
      incidentType,
      affectedUnitsCount: null,
      affectedUnitIds: [],
      lastReportAgoText: '',
      computedAt: new Date().toISOString(),
      explainer: 'Impacto por confirmar',
      unknown: true,
    };
  }

  let filtered = MOCK_UNITS.filter(u => u.orgId === orgId);

  if (scopeType === 'fleet') {
    if (!fleetName) {
      return {
        scopeType: 'fleet',
        fleetName: null,
        thresholdMinutes,
        incidentType,
        affectedUnitsCount: null,
        affectedUnitIds: [],
        lastReportAgoText: '',
        computedAt: new Date().toISOString(),
        explainer: 'Selecciona una flota para calcular el impacto',
      };
    }
    filtered = filtered.filter(u => u.fleetName === fleetName);
  } else if (scopeType === 'units') {
    if (!unitIds || unitIds.length === 0) {
      return {
        scopeType: 'units',
        fleetName: null,
        thresholdMinutes,
        incidentType,
        affectedUnitsCount: null,
        affectedUnitIds: [],
        lastReportAgoText: '',
        computedAt: new Date().toISOString(),
        explainer: 'Selecciona unidades para calcular el impacto',
      };
    }
    filtered = filtered.filter(u => unitIds.includes(u.id));
  }

  const currentTime = new Date().getTime();
  const affected = filtered.filter(u => {
    const lastReport = new Date(u.lastReportAt).getTime();
    return (currentTime - lastReport) >= thresholdMinutes * 60000;
  });

  const scopeLabel = scopeType === 'fleet' ? (fleetName || 'Flota') :
                     scopeType === 'org' ? 'Toda la cuenta' :
                     'Unidades seleccionadas';

  const thresholdLabel = thresholdMinutes >= 60 ? `${thresholdMinutes / 60}h` : `${thresholdMinutes} min`;

  let avgMinutesAgo = 0;
  if (affected.length > 0) {
    const totalMinutes = affected.reduce((sum, u) => {
      return sum + Math.floor((currentTime - new Date(u.lastReportAt).getTime()) / 60000);
    }, 0);
    avgMinutesAgo = Math.floor(totalMinutes / affected.length);
  }

  return {
    scopeType,
    fleetName: scopeType === 'fleet' ? (fleetName || null) : null,
    thresholdMinutes,
    incidentType,
    affectedUnitsCount: affected.length,
    affectedUnitIds: affected.map(u => u.id),
    lastReportAgoText: affected.length > 0 ? formatAgo(avgMinutesAgo) : '',
    computedAt: new Date().toISOString(),
    explainer: `${scopeLabel} + último reporte > ${thresholdLabel}`,
  };
}

const CATEGORY_PREFIXES: Record<string, string> = {
  'Incidencia': 'INC',
  'Soporte': 'SUP',
  'Tarea': 'TAR',
  'Configuración': 'CFG',
  'Datos': 'DAT',
  'Reportes': 'REP',
  'Otro': 'OTR'
};

export const OPERATIONAL_CATEGORIES = ['Incidencia'];
export const OPERATIONAL_MODULES = ['Monitoreo', 'Unidades', 'Dispositivos', 'Eventos'];

export function isOperationalTicket(category: string): boolean {
  return OPERATIONAL_CATEGORIES.includes(category);
}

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
  supportUserId?: string;
  endedAt?: string;
  module?: string;
  impactScope?: string;
  blockedOperation?: boolean;
  workaround?: boolean;
  priorityInternal?: string;
  messages: TicketMessage[];
  consent: ConsentState;
  logs: SessionLog[];
  changes: SessionChange[];
  impact?: TicketImpact | null;
  tempAccess?: TempAccessConsent;
  context?: TicketContext;
}

interface SupportSessionsStore {
  sessions: SupportSession[];
  addSession: (session: Omit<SupportSession, 'id' | 'createdAt' | 'logs' | 'changes' | 'sessionCode' | 'messages' | 'consent' | 'lastActivityAt' | 'supportUserId'>) => string;
  updateSession: (id: string, data: Partial<SupportSession>) => void;
  addLog: (sessionId: string, log: Omit<SessionLog, 'id' | 'timestamp'>) => void;
  addMessage: (sessionId: string, message: Omit<TicketMessage, 'id' | 'timestamp'>) => void;
  logTicketChange: (sessionId: string, change: Omit<SessionChange, 'id' | 'timestamp'>) => void;
}

const MOCK_SESSIONS: SupportSession[] = [
  {
    id: '1',
    sessionCode: 'INC-001',
    subject: 'Fallo en sincronización GPS',
    status: 'open',
    priority: 'high',
    category: 'Incidencia',
    description: 'Problema con la sincronización de dispositivos GPS en la flota norte. Ningún dispositivo transmite datos desde hace 1 hora.',
    profileId: 'sys-admin',
    profileName: 'Administrador',
    module: 'monitoreo',
    accessRules: {
      allowed: ['Zona Norte', 'Flota Premium'],
      restricted: []
    },
    createdBy: 'Carlos Mendoza',
    createdAt: '2026-01-12T06:30:00Z',
    lastActivityAt: '2026-01-12T07:15:00Z',
    attendedBy: 'Agente Numaris #12',
    supportUserId: 'temp-support-1',
    messages: [
      { id: '1', sender: 'user', text: 'Hola, tengo problemas con los GPS de la flota norte. Ningún dispositivo está transmitiendo datos desde hace 1 hora.', timestamp: '2026-01-12T06:30:00Z' },
      { id: '2', sender: 'agent', text: 'Hola Carlos, entiendo. Voy a revisar la configuración de los dispositivos y la conectividad del servidor.', timestamp: '2026-01-12T06:45:00Z' },
    ],
    consent: { status: 'active' },
    logs: [
      { id: '1', type: 'created', message: 'Ticket creado', timestamp: '2026-01-12T06:30:00Z', user: 'Carlos Mendoza' },
      { id: '2', type: 'assigned', message: 'Ticket asignado a Agente Numaris #12', timestamp: '2026-01-12T06:45:00Z' },
      { id: '3', type: 'system', message: 'Acceso de soporte activado automáticamente', timestamp: '2026-01-12T06:45:00Z' },
      { id: '4', type: 'action', message: 'Agente ingresó a la plataforma', timestamp: '2026-01-12T06:46:00Z', user: 'Agente Numaris #12' },
      { id: '5', type: 'action', message: 'Agente consultó módulo de Monitoreo', timestamp: '2026-01-12T06:48:00Z', user: 'Agente Numaris #12' },
      { id: '6', type: 'action', message: 'Agente revisó estado de unidad TRK-001', timestamp: '2026-01-12T06:52:00Z', user: 'Agente Numaris #12' },
      { id: '7', type: 'action', message: 'Agente revisó estado de unidad TRK-002', timestamp: '2026-01-12T06:54:00Z', user: 'Agente Numaris #12' },
      { id: '8', type: 'action', message: 'Agente consultó logs de conectividad de GPS-2053', timestamp: '2026-01-12T07:01:00Z', user: 'Agente Numaris #12' },
      { id: '9', type: 'action', message: 'Agente reinició conexión remota del dispositivo GPS-2053', timestamp: '2026-01-12T07:10:00Z', user: 'Agente Numaris #12' },
    ],
    changes: [],
    impact: {
      scopeType: 'fleet',
      fleetName: 'Flota Norte',
      thresholdMinutes: 60,
      incidentType: 'Pérdida de comunicación',
      affectedUnitsCount: 4,
      affectedUnitIds: ['unit_01', 'unit_02', 'unit_03', 'unit_05'],
      lastReportAgoText: 'hace 2h',
      computedAt: '2026-01-12T06:30:00Z',
      explainer: 'Flota Norte + último reporte > 1h',
    },
    tempAccess: {
      enabled: true,
      status: 'active',
      modules: ['monitoreo', 'unidades'],
      duration: 4,
      activatedAt: '2026-01-12T06:46:00Z',
      expiresAt: '2026-01-12T10:46:00Z',
    },
    context: {
      fleetName: 'Flota Norte',
      selectedUnitIds: ['unit_01', 'unit_02', 'unit_03', 'unit_05'],
    },
  },
  {
    id: '2',
    sessionCode: 'INC-002',
    subject: 'Error 403 al acceder a reportes',
    status: 'open',
    priority: 'medium',
    category: 'Incidencia',
    description: 'No puedo acceder al módulo de reportes. Aparece error 403 sin importar el navegador.',
    profileId: 'sys-admin',
    profileName: 'Administrador',
    module: 'reportes',
    accessRules: { allowed: [], restricted: [] },
    createdBy: 'Carlos Mendoza',
    createdAt: '2026-01-11T14:50:00Z',
    lastActivityAt: '2026-01-11T15:30:00Z',
    messages: [
      { id: '1', sender: 'user', text: 'Desde hoy no puedo abrir ningún reporte, me da error 403.', timestamp: '2026-01-11T14:50:00Z' },
    ],
    consent: { status: 'active' },
    logs: [
      { id: '1', type: 'created', message: 'Ticket creado', timestamp: '2026-01-11T14:50:00Z', user: 'Carlos Mendoza' },
      { id: '2', type: 'assigned', message: 'Ticket asignado a Ana Ruiz', timestamp: '2026-01-11T15:00:00Z' },
      { id: '3', type: 'system', message: 'Acceso de soporte activado automáticamente', timestamp: '2026-01-11T15:00:00Z' },
      { id: '4', type: 'action', message: 'Agente ingresó a la plataforma', timestamp: '2026-01-11T15:02:00Z', user: 'Ana Ruiz' },
      { id: '5', type: 'action', message: 'Agente consultó módulo de Reportes', timestamp: '2026-01-11T15:05:00Z', user: 'Ana Ruiz' },
      { id: '6', type: 'action', message: 'Agente revisó permisos del perfil Administrador', timestamp: '2026-01-11T15:10:00Z', user: 'Ana Ruiz' },
      { id: '7', type: 'action', message: 'Agente modificó permisos de acceso a reportes', timestamp: '2026-01-11T15:18:00Z', user: 'Ana Ruiz' },
    ],
    changes: [],
    attendedBy: 'Ana Ruiz',
    tempAccess: {
      enabled: true,
      status: 'active',
      modules: ['reportes', 'configuracion'],
      duration: 4,
      activatedAt: '2026-01-11T15:00:00Z',
      expiresAt: '2026-01-11T19:00:00Z',
    },
  },
  {
    id: '3',
    sessionCode: 'SUP-001',
    subject: 'Ayuda para configurar geocercas',
    status: 'waiting',
    priority: 'low',
    category: 'Soporte',
    description: 'Necesito ayuda para configurar las geocercas del centro de distribución norte.',
    profileId: 'sys-admin',
    profileName: 'Administrador',
    module: 'configuracion',
    accessRules: { allowed: [], restricted: [] },
    createdBy: 'Carlos Mendoza',
    createdAt: '2026-01-10T10:00:00Z',
    lastActivityAt: '2026-01-10T11:20:00Z',
    attendedBy: 'Laura Martínez',
    messages: [
      { id: '1', sender: 'user', text: 'Necesito ayuda para configurar geocercas en el centro de distribución norte.', timestamp: '2026-01-10T10:00:00Z' },
      { id: '2', sender: 'agent', text: 'Claro, te explico el proceso. Primero ve a Zonas > Nueva geocerca.', timestamp: '2026-01-10T10:15:00Z' },
      { id: '3', sender: 'user', text: 'Perfecto, ya la creé. ¿Cómo le asigno una regla de alerta?', timestamp: '2026-01-10T10:45:00Z' },
      { id: '4', sender: 'agent', text: 'Ve a Reglas > Nueva regla y selecciona la geocerca que acabas de crear como condición.', timestamp: '2026-01-10T11:00:00Z' },
    ],
    consent: { status: 'read_only' },
    logs: [
      { id: '1', type: 'created', message: 'Ticket creado', timestamp: '2026-01-10T10:00:00Z', user: 'Carlos Mendoza' },
      { id: '2', type: 'assigned', message: 'Ticket asignado a Laura Martínez', timestamp: '2026-01-10T10:10:00Z' },
      { id: '3', type: 'system', message: 'Acceso de soporte activado automáticamente', timestamp: '2026-01-10T10:10:00Z' },
      { id: '4', type: 'action', message: 'Agente ingresó a la plataforma', timestamp: '2026-01-10T10:12:00Z', user: 'Laura Martínez' },
      { id: '5', type: 'action', message: 'Agente consultó módulo de Configuración', timestamp: '2026-01-10T10:14:00Z', user: 'Laura Martínez' },
      { id: '6', type: 'action', message: 'Agente revisó configuración de geocercas', timestamp: '2026-01-10T10:20:00Z', user: 'Laura Martínez' },
      { id: '7', type: 'action', message: 'Agente creó geocerca "Centro distribución Norte"', timestamp: '2026-01-10T10:35:00Z', user: 'Laura Martínez' },
      { id: '8', type: 'action', message: 'Agente configuró regla de alerta para geocerca', timestamp: '2026-01-10T11:00:00Z', user: 'Laura Martínez' },
    ],
    changes: [],
  },
  {
    id: '4',
    sessionCode: 'TAR-001',
    subject: 'Solicitud de reporte personalizado',
    status: 'resolved',
    priority: 'low',
    category: 'Tarea',
    description: 'Solicito un reporte personalizado de consumo de combustible por flota para el último trimestre.',
    profileId: 'sys-admin',
    profileName: 'Administrador',
    module: 'reportes',
    accessRules: { allowed: [], restricted: [] },
    createdBy: 'Carlos Mendoza',
    createdAt: '2026-01-08T09:00:00Z',
    lastActivityAt: '2026-01-09T16:00:00Z',
    attendedBy: 'Pedro Gómez',
    messages: [
      { id: '1', sender: 'user', text: 'Necesito un reporte de combustible por flota del último trimestre.', timestamp: '2026-01-08T09:00:00Z' },
      { id: '2', sender: 'agent', text: 'Listo, he generado el reporte. Lo encontrarás en Reportes > Personalizados.', timestamp: '2026-01-09T16:00:00Z' },
    ],
    consent: { status: 'read_only' },
    logs: [
      { id: '1', type: 'created', message: 'Ticket creado', timestamp: '2026-01-08T09:00:00Z', user: 'Carlos Mendoza' },
      { id: '2', type: 'assigned', message: 'Ticket asignado a Pedro Gómez', timestamp: '2026-01-08T09:30:00Z' },
      { id: '3', type: 'system', message: 'Acceso de soporte activado automáticamente', timestamp: '2026-01-08T09:30:00Z' },
      { id: '4', type: 'action', message: 'Agente ingresó a la plataforma', timestamp: '2026-01-08T09:35:00Z', user: 'Pedro Gómez' },
      { id: '5', type: 'action', message: 'Agente consultó módulo de Reportes', timestamp: '2026-01-08T09:40:00Z', user: 'Pedro Gómez' },
      { id: '6', type: 'action', message: 'Agente generó reporte de combustible por flota (Q4)', timestamp: '2026-01-09T14:00:00Z', user: 'Pedro Gómez' },
      { id: '7', type: 'action', message: 'Agente exportó reporte a Reportes > Personalizados', timestamp: '2026-01-09T15:45:00Z', user: 'Pedro Gómez' },
      { id: '8', type: 'system', message: 'Ticket resuelto', timestamp: '2026-01-09T16:00:00Z' },
      { id: '9', type: 'system', message: 'Acceso de soporte revocado automáticamente', timestamp: '2026-01-09T16:00:00Z' },
    ],
    changes: [],
  },
  {
    id: '5',
    sessionCode: 'INC-003',
    subject: 'Mapa no carga en navegador Firefox',
    status: 'open',
    priority: 'low',
    category: 'Incidencia',
    description: 'El mapa de monitoreo no renderiza en Firefox 120. En Chrome funciona bien.',
    profileId: 'sys-admin',
    profileName: 'Administrador',
    module: 'monitoreo',
    accessRules: { allowed: [], restricted: [] },
    createdBy: 'Carlos Mendoza',
    createdAt: '2026-01-11T09:50:00Z',
    lastActivityAt: '2026-01-11T09:50:00Z',
    messages: [
      { id: '1', sender: 'user', text: 'El mapa de monitoreo no carga en Firefox. Solo veo una pantalla gris.', timestamp: '2026-01-11T09:50:00Z' },
    ],
    consent: { status: 'read_only' },
    logs: [
      { id: '1', type: 'created', message: 'Ticket creado', timestamp: '2026-01-11T09:50:00Z', user: 'Carlos Mendoza' },
    ],
    changes: [],
  },
  {
    id: '6',
    sessionCode: 'INC-004',
    subject: 'Dashboard no actualiza en tiempo real',
    status: 'closed',
    priority: 'medium',
    category: 'Incidencia',
    description: 'El dashboard principal no se actualiza automáticamente, hay que recargar la página manualmente.',
    profileId: 'sys-admin',
    profileName: 'Administrador',
    module: 'monitoreo',
    accessRules: { allowed: [], restricted: [] },
    createdBy: 'Carlos Mendoza',
    createdAt: '2026-01-05T13:50:00Z',
    lastActivityAt: '2026-01-07T10:00:00Z',
    attendedBy: 'Agente Numaris #8',
    endedAt: '2026-01-07T10:00:00Z',
    messages: [
      { id: '1', sender: 'user', text: 'El dashboard no se actualiza solo, tengo que recargar.', timestamp: '2026-01-05T13:50:00Z' },
      { id: '2', sender: 'agent', text: 'Hemos identificado el problema. Era un issue con WebSockets. Ya está corregido.', timestamp: '2026-01-07T09:50:00Z' },
      { id: '3', sender: 'system', text: 'Ticket cerrado', timestamp: '2026-01-07T10:00:00Z' },
    ],
    consent: { status: 'read_only' },
    logs: [
      { id: '1', type: 'created', message: 'Ticket creado', timestamp: '2026-01-05T13:50:00Z', user: 'Carlos Mendoza' },
      { id: '2', type: 'assigned', message: 'Ticket asignado a Agente Numaris #8', timestamp: '2026-01-05T14:00:00Z' },
      { id: '3', type: 'system', message: 'Acceso de soporte activado automáticamente', timestamp: '2026-01-05T14:00:00Z' },
      { id: '4', type: 'action', message: 'Agente ingresó a la plataforma', timestamp: '2026-01-05T14:05:00Z', user: 'Agente Numaris #8' },
      { id: '5', type: 'action', message: 'Agente consultó módulo de Monitoreo', timestamp: '2026-01-05T14:10:00Z', user: 'Agente Numaris #8' },
      { id: '6', type: 'action', message: 'Agente revisó configuración de WebSockets', timestamp: '2026-01-06T09:00:00Z', user: 'Agente Numaris #8' },
      { id: '7', type: 'action', message: 'Agente modificó parámetros de reconexión del dashboard', timestamp: '2026-01-07T09:30:00Z', user: 'Agente Numaris #8' },
      { id: '8', type: 'ended', message: 'Ticket cerrado', timestamp: '2026-01-07T10:00:00Z' },
      { id: '9', type: 'system', message: 'Acceso de soporte revocado automáticamente', timestamp: '2026-01-07T10:00:00Z' },
    ],
    changes: [],
  },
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
    const supportUserId = `support-${id}`;

    const newSession: SupportSession = {
      ...sessionData,
      id,
      sessionCode,
      createdAt: new Date().toISOString(),
      lastActivityAt: new Date().toISOString(),
      messages: [],
      consent: { status: 'active' },
      supportUserId,
      logs: [
        {
          id: '1',
          type: 'created',
          message: 'Ticket creado',
          timestamp: new Date().toISOString(),
          user: sessionData.createdBy
        },
        {
          id: '2',
          type: 'system',
          message: 'Usuario de soporte temporal generado y vinculado',
          timestamp: new Date().toISOString(),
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
  },

  logTicketChange: (sessionId, changeData) => {
    set((state) => ({
      sessions: state.sessions.map(s => {
        if (s.id === sessionId) {
          return {
            ...s,
            changes: [...s.changes, {
              ...changeData,
              id: String(s.changes.length + 1),
              timestamp: new Date().toISOString()
            }]
          };
        }
        return s;
      })
    }));
  }
}));
