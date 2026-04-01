import dayjs from 'dayjs';

const seededRandom = (index: number, offset: number = 0, seed: number = 12345) => {
  const x = Math.sin(seed + index + offset) * 10000;
  return x - Math.floor(x);
};

export type ConnectionStatus = 'online' | 'warning' | 'offline';

export interface Unidad {
  id: string;
  nombre: string;
  estado: 'Activo' | 'Inactivo' | 'En ruta' | 'Detenido';
  position: [number, number];
  heading: number;
  lastReportMinutes: number;
  speed: number;
  ignition: boolean;
  battery: number;
  temperature: number;
  odometer: number;
  deviceImei: string;
  deviceManufacturer: string;
  deviceModel: string;
}

export interface Evento {
  id: string;
  evento: string;
  fechaCreacion: string;
  severidad: 'Alta' | 'Media' | 'Baja' | 'Informativa';
  position: [number, number];
  etiqueta: string;
  responsable: string;
  unidadId: string;
  status: 'Abierto' | 'En progreso' | 'Cerrado';
}

export interface Zona {
  id: string;
  nombre: string;
  color: string;
  center: [number, number];
  radius: number;
  etiquetas: string[];
  vehicleCount: number;
  visible: boolean;
}

export interface HistorialEntry {
  date: string;
  dayOfWeek: string;
  distance: number;
  visible: boolean;
}

const EVENT_TEMPLATES: { nombre: string; severidad: Evento['severidad'] }[] = [
  { nombre: 'Límite de velocidad excedido', severidad: 'Alta' },
  { nombre: 'Botón de pánico activado', severidad: 'Alta' },
  { nombre: 'Parada abrupta detectada', severidad: 'Informativa' },
  { nombre: 'Desconexión de batería', severidad: 'Alta' },
  { nombre: 'Frenazo de emergencia', severidad: 'Alta' },
  { nombre: 'Exceso de velocidad', severidad: 'Media' },
  { nombre: 'Colisión inminente', severidad: 'Media' },
  { nombre: 'Error del conductor', severidad: 'Media' },
  { nombre: 'Desprendimiento detectado', severidad: 'Media' },
  { nombre: 'Obstrucción en la vía', severidad: 'Baja' },
  { nombre: 'Pérdida de control', severidad: 'Informativa' },
  { nombre: 'Distracción al volante', severidad: 'Baja' },
  { nombre: 'Fallo en los frenos', severidad: 'Alta' },
  { nombre: 'Cambio brusco de carril', severidad: 'Media' },
  { nombre: 'Batería baja', severidad: 'Baja' },
  { nombre: 'Acceso no autorizado', severidad: 'Alta' },
  { nombre: 'Mantenimiento programado', severidad: 'Informativa' },
  { nombre: 'Temperatura elevada del motor', severidad: 'Media' },
  { nombre: 'Puerta abierta durante tránsito', severidad: 'Baja' },
  { nombre: 'Sistema actualizado', severidad: 'Informativa' },
  { nombre: 'Señal GPS débil', severidad: 'Baja' },
  { nombre: 'Cinturón de seguridad sin abrochar', severidad: 'Media' },
];

const RESPONSABLES = ['Carlos M.', 'Ana G.', 'Roberto S.', 'María L.', 'José P.'];
const ETIQUETAS = ['Seguridad', 'Mantenimiento', 'Operación', 'Emergencia', 'Sistema'];
const ESTADOS_EVENTO: Evento['status'][] = ['Abierto', 'En progreso', 'Cerrado'];

const UNIT_NAMES = [
  'ADH00', 'BEI01', 'CFJ02', 'DGK03', 'EHL04',
  'FIM05', 'GJN06', 'HKO07', 'ILP08', 'JMQ09',
  'KNR10', 'LOS11', 'MPT12', 'NQU13', 'ORV14',
];

const ESTADOS_UNIDAD: Unidad['estado'][] = ['Activo', 'Inactivo', 'En ruta', 'Detenido'];
const MANUFACTURERS = ['Teltonika', 'Queclink', 'CalAmp', 'Concox'];
const MODELS = ['FMB920', 'GV300', 'LMU-2630', 'GT06E'];

const CENTER_LAT = 20.659699;
const CENTER_LNG = -103.349609;

export function generateUnidades(): Unidad[] {
  return UNIT_NAMES.map((name, i) => {
    const lat = CENTER_LAT + (seededRandom(i, 0) - 0.5) * 0.1;
    const lng = CENTER_LNG + (seededRandom(i, 1) - 0.5) * 0.1;
    const estadoIdx = Math.floor(seededRandom(i, 2) * 4);
    const heading = Math.floor(seededRandom(i, 3) * 360);
    const lastReport = Math.floor(seededRandom(i, 4) * 90);
    const speed = ESTADOS_UNIDAD[estadoIdx] === 'En ruta' ? Math.floor(seededRandom(i, 5) * 120) : 0;
    const mfgIdx = Math.floor(seededRandom(i, 8) * MANUFACTURERS.length);

    return {
      id: `unidad-${i}`,
      nombre: `Unidad ${name}`,
      estado: ESTADOS_UNIDAD[estadoIdx],
      position: [lat, lng],
      heading,
      lastReportMinutes: lastReport,
      speed,
      ignition: ESTADOS_UNIDAD[estadoIdx] !== 'Inactivo',
      battery: Math.floor(50 + seededRandom(i, 6) * 50),
      temperature: Math.floor(60 + seededRandom(i, 7) * 40),
      odometer: Math.floor(10000 + seededRandom(i, 9) * 90000),
      deviceImei: `35${Math.floor(1000000000000 + seededRandom(i, 10) * 9000000000000)}`,
      deviceManufacturer: MANUFACTURERS[mfgIdx],
      deviceModel: MODELS[mfgIdx],
    };
  });
}

export function generateEventos(): Evento[] {
  const events: Evento[] = [];
  for (let i = 0; i < 30; i++) {
    const templateIdx = Math.floor(seededRandom(i, 20) * EVENT_TEMPLATES.length);
    const template = EVENT_TEMPLATES[templateIdx];
    const lat = CENTER_LAT + (seededRandom(i, 21) - 0.5) * 0.1;
    const lng = CENTER_LNG + (seededRandom(i, 22) - 0.5) * 0.1;
    const hoursAgo = Math.floor(seededRandom(i, 23) * 72);
    const unidadIdx = Math.floor(seededRandom(i, 24) * 15);
    const respIdx = Math.floor(seededRandom(i, 25) * RESPONSABLES.length);
    const etqIdx = Math.floor(seededRandom(i, 26) * ETIQUETAS.length);
    const statusIdx = Math.floor(seededRandom(i, 27) * ESTADOS_EVENTO.length);

    events.push({
      id: `event-${i}`,
      evento: template.nombre,
      fechaCreacion: dayjs().subtract(hoursAgo, 'hour').toISOString(),
      severidad: template.severidad,
      position: [lat, lng],
      etiqueta: ETIQUETAS[etqIdx],
      responsable: RESPONSABLES[respIdx],
      unidadId: `unidad-${unidadIdx}`,
      status: ESTADOS_EVENTO[statusIdx],
    });
  }
  return events;
}

export function generateZonas(): Zona[] {
  const zoneDefs = [
    { nombre: 'ZONA CENTRO', color: '#3b82f6', center: [20.6697, -103.3496] as [number, number], radius: 1200 },
    { nombre: 'ZAPOPAN', color: '#22c55e', center: [20.7230, -103.3842] as [number, number], radius: 2500 },
    { nombre: 'TLAQUEPAQUE', color: '#f97316', center: [20.6359, -103.3117] as [number, number], radius: 1800 },
    { nombre: 'TONALÁ', color: '#eab308', center: [20.6253, -103.2349] as [number, number], radius: 2000 },
    { nombre: 'GUADALAJARA OESTE', color: '#8b5cf6', center: [20.6700, -103.4100] as [number, number], radius: 2000 },
    { nombre: 'GUADALAJARA NORTE', color: '#ec4899', center: [20.7100, -103.3500] as [number, number], radius: 1500 },
    { nombre: 'GUADALAJARA SUR', color: '#14b8a6', center: [20.6100, -103.3500] as [number, number], radius: 1800 },
    { nombre: 'AEROPUERTO', color: '#ef4444', center: [20.5218, -103.3109] as [number, number], radius: 1500 },
    { nombre: 'UNIVERSIDAD', color: '#6366f1', center: [20.7380, -103.3810] as [number, number], radius: 800 },
    { nombre: 'PERIFÉRICO', color: '#06b6d4', center: [20.6600, -103.4200] as [number, number], radius: 3000 },
    { nombre: 'Zona CDMX', color: '#84cc16', center: [19.4326, -99.1332] as [number, number], radius: 5000 },
  ];

  return zoneDefs.map((z, i) => ({
    id: `zona-${i}`,
    nombre: z.nombre,
    color: z.color,
    center: z.center,
    radius: z.radius,
    etiquetas: [ETIQUETAS[i % ETIQUETAS.length]],
    vehicleCount: Math.floor(seededRandom(i, 30) * 5),
    visible: true,
  }));
}

export function generateHistorial(): HistorialEntry[] {
  const entries: HistorialEntry[] = [];
  const daysOfWeek = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  for (let i = 0; i < 20; i++) {
    const date = dayjs().subtract(i, 'day');
    entries.push({
      date: date.format('YYYY-MM-DD'),
      dayOfWeek: daysOfWeek[date.day()],
      distance: Math.floor(50 + seededRandom(i, 40) * 200),
      visible: false,
    });
  }
  return entries;
}

export function getMarkerColor(lastReportMinutes: number): string {
  if (lastReportMinutes <= 30) return '#48bc19';
  if (lastReportMinutes <= 60) return '#f9a314';
  return '#ff4446';
}

export function getEstadoBadge(estado: Unidad['estado']): { bg: string; color: string } {
  switch (estado) {
    case 'Activo': return { bg: '#d1fae5', color: '#059669' };
    case 'Inactivo': return { bg: '#fee2e2', color: '#dc2626' };
    case 'En ruta': return { bg: '#dbeafe', color: '#2563eb' };
    case 'Detenido': return { bg: '#fef3c7', color: '#d97706' };
  }
}

export function getSeveridadColor(severidad: Evento['severidad']): { bg: string; text: string; border: string } {
  switch (severidad) {
    case 'Alta': return { bg: '#fecaca', text: '#dc2626', border: '#dc2626' };
    case 'Media': return { bg: '#fed7aa', text: '#ea580c', border: '#ea580c' };
    case 'Baja': return { bg: '#bfdbfe', text: '#2563eb', border: '#2563eb' };
    case 'Informativa': return { bg: '#a5f3fc', text: '#0891b2', border: '#0891b2' };
  }
}

export function getStatusColor(status: Evento['status']): { dot: string; label: string } {
  switch (status) {
    case 'Abierto': return { dot: '#52c41a', label: 'Abierto' };
    case 'En progreso': return { dot: '#3b82f6', label: 'En progreso' };
    case 'Cerrado': return { dot: '#ef4444', label: 'Cerrado' };
  }
}

export function formatLastReport(minutes: number): string {
  if (minutes < 1) return 'Ahora';
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} hr`;
  const days = Math.floor(hours / 24);
  return `Hace ${days} día${days > 1 ? 's' : ''}`;
}
