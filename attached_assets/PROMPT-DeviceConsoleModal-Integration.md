# PROMPT — Integración pixel-perfect: Consola de Dispositivo (Numaris/NEXT)

> Pega este prompt en otro Replit (React + Vite + TS) para obtener la **Consola de Dispositivo** completa: modal de 880px con tres tabs (Comandos, Actividad, Conectividad) y heatmap de conectividad responsive con popovers de latencia. Diseño pixel-perfect.

---

## 1. Stack requerido

- React 18 o 19 + TypeScript
- Vite (recomendado, no obligatorio)
- **Ant Design v6** (`antd@^6.1.3`)
- **Lucide React** (`lucide-react@^0.545.0`)
- **@ant-design/icons** v6

### Comando de instalación

```bash
npm install antd@^6.1.3 @ant-design/icons@^6.1.0 lucide-react@^0.545.0
```

### Fuente tipográfica (obligatoria)

Agrega en `index.html` dentro de `<head>`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;500;600;700&display=swap" rel="stylesheet">
```

---

## 2. CSS global obligatorio

Agrega esto al final de tu `index.css` / `globals.css` (sin esto el modal tendrá padding extra de antd y no se verá pixel-perfect):

```css
.device-console-modal.ant-modal .ant-modal-content,
.device-console-modal .ant-modal-content,
div.device-console-modal .ant-modal-content {
  padding: 0 !important;
  overflow: hidden;
  border-radius: 12px !important;
}

.device-console-modal.ant-modal .ant-modal-header,
.device-console-modal .ant-modal-header {
  padding: 20px 20px 16px 20px !important;
  margin: 0 !important;
  border-bottom: 1px solid #e5e7eb;
}

.device-console-modal.ant-modal .ant-modal-body,
.device-console-modal .ant-modal-body {
  padding: 0 !important;
}

.device-console-modal.ant-modal .ant-modal-close,
.device-console-modal .ant-modal-close {
  top: 16px !important;
  right: 16px !important;
}

[class*="device-console-modal"] > div {
  padding: 0 !important;
}

.device-console-modal-root .ant-modal {
  padding: 0 !important;
}

.device-console-modal-root .ant-modal-wrap .device-console-modal {
  padding: 0 !important;
}

.device-console-modal {
  padding: 0 !important;
}
```

---

## 3. Tokens de diseño (referencia)

### Colores

| Token | Valor | Uso |
|---|---|---|
| Azul primario (link/acento) | `#1867FF` | ID de dispositivo, botón Enviar, filtro Comandos |
| Texto principal | `#1f2937` / `#262626` | Títulos, valores |
| Texto secundario | `#344054` | Cuerpo, tabs |
| Texto terciario | `#667085` / `#8c8c8c` | Labels, descripciones |
| Borde sutil | `#e5e7eb` / `#f0f0f0` / `#f5f5f5` | Divisores, bordes de cards |
| Fondo modal | `#ffffff` | Modal body |
| Fondo panel izquierdo | `#f9fafb` | Sidebar de tabs |
| Fondo tab activo | `#e8e8e8` | Estado activo |
| Verde (en tiempo real) | `#52c41a` | Heatmap realtime, dot Actividad |
| Violeta (histórico) | `#b37feb` | Heatmap histórico, dot Actividad |
| Gris claro (sin info) | `#e8e8e8` | Heatmap empty |
| Gris muy claro (futuro) | `#f5f5f5` (op. 0.35) | Heatmap future |
| Rojo (cancelar) | `#ff4d4f` | Acción cancelar |

### Dimensiones

| Constante | Valor |
|---|---|
| Modal width | 880px (centrado) |
| Modal min-height interno | 480px |
| Border-radius modal | 12px |
| Sidebar tabs width | 200px |
| Padding contenido tabs | 20px 24px |
| Heatmap card padding | 20px |
| Heatmap CELL_GAP | 2px |
| Heatmap DAY_LABEL_W | 52px |
| Heatmap NUM_DAYS | 10 |
| Cell size (responsive) | 8–18px |
| Popover width | 240px |

### Tipografía

- Family global: `'Source Sans 3', sans-serif`
- Título modal: 16px / 600
- Título tab body: 16px / 600
- Texto descripción: 14px / 400 / `#667085`
- Tabs sidebar: 14px / 400 (500 si activo)
- Etiquetas heatmap (eje X/Y): 12px
- Popover hora rango: 20px / 700
- Botón "Enviar" (Comandos): borderRadius 20, height 36, fontWeight 500

---

## 4. Archivo único — `DeviceConsoleModal.tsx`

Crea este archivo en `src/components/DeviceConsoleModal.tsx` (o donde prefieras):

```tsx
import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Modal, Button, Select, Dropdown, Tooltip, Empty, Popover, ConfigProvider } from 'antd';
import {
  CloseOutlined,
  InfoCircleOutlined,
  ReloadOutlined,
  DownOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { Monitor, Send, Crosshair, SlidersHorizontal, Wifi, Clock } from 'lucide-react';

interface ActivityRecord {
  id: string;
  deviceTimestamp: string;
  serverTimestamp: string;
  movementStatus: string;
  gsmSignal: number;
  isHistorical: boolean;
}

interface CommandRecord {
  id: string;
  time: string;
  command: string;
  sentBy: string;
  status: 'pending' | 'sent' | 'error' | 'cancelled' | 'response';
  chainCommands?: string[];
}

interface CommandDefinition {
  name: string;
  description: string;
}

interface ConnectivityCell {
  date: string;
  fullDate: string;
  slotStart: string;
  slotEnd: string;
  state: 'realtime' | 'historical' | 'empty' | 'future';
  eventsCount: number;
  messagesCount: number;
  firstDeviceTimestamp?: string;
  lastDeviceTimestamp?: string;
  firstServerTimestamp?: string;
  lastServerTimestamp?: string;
}

const AVAILABLE_COMMANDS: CommandDefinition[] = [
  { name: 'Version_de_firmware', description: 'Obtener la version de firmware del dispositivo' },
  { name: 'Activar_trip_odometer', description: 'Activar el odómetro de viaje del dispositivo' },
  { name: 'Reiniciar_dispositivo', description: 'Reiniciar el dispositivo de forma remota' },
  { name: 'Obtener_ubicacion', description: 'Solicitar la ubicación actual del dispositivo' },
  { name: 'Configurar_intervalo', description: 'Configurar el intervalo de reporte del dispositivo' },
];

const MOCK_COMMANDS: CommandRecord[] = [
  { id: '1', time: '10:41:14 pm', command: 'Version_de_firmware', sentBy: 'mariana.manzo+test@numaris.com', status: 'sent', chainCommands: ['getver'] },
  { id: '2', time: '10:40:59 pm', command: 'Version_de_firmware', sentBy: 'mariana.manzo+test@numaris.com', status: 'sent' },
  { id: '3', time: '10:40:51 pm', command: 'Activar_trip_odometer', sentBy: 'mariana.manzo+test@numaris.com', status: 'sent' },
  { id: '4', time: '10:40:15 pm', command: 'Activar_trip_odometer', sentBy: 'mariana.manzo+test@numaris.com', status: 'sent' },
  { id: '5', time: '10:40:05 pm', command: 'Version_de_firmware', sentBy: 'mariana.manzo+test@numaris.com', status: 'cancelled' },
];

const generateMockActivity = (): ActivityRecord[] => {
  const records: ActivityRecord[] = [];
  const now = new Date();
  const statuses = ['Detenido', 'En movimiento', 'Ralentí', 'Detenido'];
  for (let i = 0; i < 8; i++) {
    const dt = new Date(now.getTime() - i * 35 * 60000);
    const serverDt = new Date(dt.getTime() + Math.floor(Math.random() * 180000));
    const isHist = i > 5 ? true : false;
    records.push({
      id: `act-${i}`,
      deviceTimestamp: dt.toISOString(),
      serverTimestamp: serverDt.toISOString(),
      movementStatus: statuses[i % statuses.length],
      gsmSignal: [100, 85, 92, 100, 78, 95, 88, 100][i],
      isHistorical: isHist,
    });
  }
  return records;
};

const generateConnectivityData = (numDays: number): ConnectivityCell[][] => {
  const now = new Date();
  const currentHour = now.getHours();
  const currentSlot = currentHour * 2 + (now.getMinutes() >= 30 ? 1 : 0);
  const days: ConnectivityCell[][] = [];

  const seed = (d: number, s: number) => ((d * 48 + s) * 2654435761) >>> 0;

  for (let d = 0; d < numDays; d++) {
    const dayDate = new Date(now);
    dayDate.setDate(dayDate.getDate() - (numDays - 1 - d));
    const dateStr = dayDate.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
    const fullDateStr = dayDate.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
    const isToday = d === numDays - 1;
    const slots: ConnectivityCell[] = [];

    for (let s = 0; s < 48; s++) {
      const h = Math.floor(s / 2);
      const m = (s % 2) * 30;
      const slotStart = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const nextS = s + 1;
      const nh = Math.floor(nextS / 2);
      const nm = (nextS % 2) * 30;
      const slotEnd = nextS < 48
        ? `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`
        : '00:00';

      if (isToday && s > currentSlot) {
        slots.push({ date: dateStr, fullDate: fullDateStr, slotStart, slotEnd, state: 'future', eventsCount: 0, messagesCount: 0 });
        continue;
      }

      const rng = seed(d, s) % 100;
      let state: ConnectivityCell['state'];
      let eventsCount = 0;

      if (rng < 72) {
        state = 'realtime';
        eventsCount = 1 + (seed(d, s + 100) % 8);
      } else if (rng < 82) {
        state = 'historical';
        eventsCount = 1 + (seed(d, s + 200) % 3);
      } else {
        state = 'empty';
      }

      const slotDate = new Date(dayDate);
      slotDate.setHours(h, m, 0, 0);
      const firstDev = slotDate.toISOString();
      const lastDev = new Date(slotDate.getTime() + (seed(d, s + 300) % 1800000)).toISOString();
      const firstSrv = new Date(slotDate.getTime() + (state === 'historical' ? 600000 : (seed(d, s + 400) % 120000))).toISOString();
      const lastSrv = new Date(new Date(lastDev).getTime() + (state === 'historical' ? 900000 : (seed(d, s + 500) % 180000))).toISOString();

      const messagesCount = state !== 'empty' ? eventsCount + (seed(d, s + 600) % 4) : 0;

      slots.push({
        date: dateStr,
        fullDate: fullDateStr,
        slotStart,
        slotEnd,
        state,
        eventsCount,
        messagesCount,
        firstDeviceTimestamp: state !== 'empty' ? firstDev : undefined,
        lastDeviceTimestamp: state !== 'empty' ? lastDev : undefined,
        firstServerTimestamp: state !== 'empty' ? firstSrv : undefined,
        lastServerTimestamp: state !== 'empty' ? lastSrv : undefined,
      });
    }
    days.push(slots);
  }
  return days;
};

type FilterType = 'all' | 'pending' | 'sent' | 'error' | 'cancelled' | 'responses';

const FILTER_OPTIONS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'Todos los registros' },
  { key: 'pending', label: 'Pendientes' },
  { key: 'sent', label: 'Enviados' },
  { key: 'error', label: 'Con error' },
  { key: 'cancelled', label: 'Cancelados' },
  { key: 'responses', label: 'Respuestas de comandos' },
];

const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' })
    + ', ' + d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false });
};

const CELL_COLORS: Record<string, string> = {
  realtime: '#52c41a',
  historical: '#b37feb',
  empty: '#e8e8e8',
  future: '#f5f5f5',
};

const STATE_LABELS: Record<string, string> = {
  realtime: 'En tiempo real',
  historical: 'Histórico recuperado',
  empty: 'Sin información',
  future: 'Aún no disponible',
};

const fmtLatency = (ms: number): string => {
  const totalSec = Math.round(ms / 1000);
  if (totalSec < 60) return `${totalSec} s`;
  const totalMin = Math.round(totalSec / 60);
  if (totalMin < 60) return `${totalMin} m`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m > 0 ? `${h} h ${m} m` : `${h} h`;
};

const computeLatencies = (cell: ConnectivityCell): { latency: string; maxLatency: string } | null => {
  if (!cell.firstDeviceTimestamp || !cell.firstServerTimestamp) return null;
  const delayFirst = Math.abs(new Date(cell.firstServerTimestamp).getTime() - new Date(cell.firstDeviceTimestamp).getTime());
  const delayLast = cell.lastDeviceTimestamp && cell.lastServerTimestamp
    ? Math.abs(new Date(cell.lastServerTimestamp).getTime() - new Date(cell.lastDeviceTimestamp).getTime())
    : delayFirst;
  const minDelay = Math.min(delayFirst, delayLast);
  const maxDelay = Math.max(delayFirst, delayLast);
  return { latency: fmtLatency(minDelay), maxLatency: fmtLatency(maxDelay) };
};

const tooltipLabelStyle: React.CSSProperties = { color: '#8c8c8c', marginRight: 4 };

const ConnectivityPopoverContent: React.FC<{ cell: ConnectivityCell }> = ({ cell }) => {
  const hasData = cell.state === 'realtime' || cell.state === 'historical';
  const latencies = hasData ? computeLatencies(cell) : null;

  return (
    <div style={{ fontSize: 14, lineHeight: 1.8, width: 240, fontFamily: "'Source Sans 3', sans-serif", color: '#344054' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 4, color: '#1f2937', fontSize: 13, fontWeight: 400, lineHeight: 1.5 }}>
        <div style={{ width: 10, height: 10, borderRadius: 2, background: CELL_COLORS[cell.state], flexShrink: 0 }} />
        {STATE_LABELS[cell.state]}
      </div>
      <div style={{ textAlign: 'center', marginBottom: 4 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#1f2937', fontWeight: 700, fontSize: 20, lineHeight: 1.5, background: '#f9fafb', borderRadius: 6, padding: '6px 8px' }}>
          <Clock size={18} style={{ color: '#8c8c8c' }} />
          {cell.slotStart} – {cell.slotEnd}
        </span>
      </div>
      <div style={{ textAlign: 'center', color: '#667085', fontSize: 13, marginBottom: 6, lineHeight: 1.5 }}>{cell.fullDate}</div>

      {latencies && (
        <>
          <div style={{ borderTop: '1px solid #f0f0f0', marginTop: 4, marginBottom: 6 }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <div style={{ background: '#f9fafb', borderRadius: 6, padding: '4px 8px', whiteSpace: 'nowrap' }}><span style={tooltipLabelStyle}>Lat. mín.:</span> <strong>{latencies.latency}</strong></div>
            <div style={{ background: '#f9fafb', borderRadius: 6, padding: '4px 8px', whiteSpace: 'nowrap' }}><span style={tooltipLabelStyle}>Lat. máx.:</span> <strong>{latencies.maxLatency}</strong></div>
          </div>
          {cell.state === 'historical' && (
            <div style={{ marginTop: 4, color: '#b37feb', fontStyle: 'italic', fontSize: 12 }}>
              Nota: la información fue recibida posteriormente
            </div>
          )}
        </>
      )}
    </div>
  );
};

const ConnectivityHeatmap: React.FC = () => {
  const NUM_DAYS = 10;
  const connectivityData = useMemo(() => generateConnectivityData(NUM_DAYS), []);

  const stats = useMemo(() => {
    let rt = 0, hist = 0, empty = 0, total = 0;
    connectivityData.forEach(day => day.forEach(cell => {
      if (cell.state === 'future') return;
      total++;
      if (cell.state === 'realtime') rt++;
      else if (cell.state === 'historical') hist++;
      else empty++;
    }));
    return {
      realtime: total ? Math.round((rt / total) * 100) : 0,
      historical: total ? Math.round((hist / total) * 100) : 0,
      empty: total ? Math.round((empty / total) * 100) : 0,
    };
  }, [connectivityData]);

  const timeLabels = useMemo(() => {
    const labels: string[] = [];
    for (let s = 0; s < 48; s++) {
      const h = Math.floor(s / 2);
      const m = (s % 2) * 30;
      labels.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    }
    return labels;
  }, []);

  const CELL_GAP = 2;
  const DAY_LABEL_W = 52;
  const containerRef = useRef<HTMLDivElement>(null);
  const [cellSize, setCellSize] = useState(10);

  const measureCells = useCallback(() => {
    if (!containerRef.current) return;
    const availW = containerRef.current.clientWidth - DAY_LABEL_W - 4;
    const numSlots = 48;
    const totalGap = CELL_GAP * (numSlots - 1);
    const maxCellW = Math.floor((availW - totalGap) / numSlots);
    setCellSize(Math.max(8, Math.min(maxCellW, 18)));
  }, []);

  useEffect(() => {
    measureCells();
    const ro = new ResizeObserver(measureCells);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [measureCells]);

  const popoverProps = {
    trigger: 'hover' as const,
    placement: 'top' as const,
    arrow: true,
    overlayInnerStyle: { padding: '12px 16px', borderRadius: 10, boxShadow: '0 6px 24px rgba(0,0,0,0.12)' },
  };

  return (
    <div ref={containerRef}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12,
        fontFamily: "'Source Sans 3', sans-serif",
      }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#1f2937' }}>Histórico de Conectividad</div>
        <div style={{ display: 'flex', gap: 16, fontSize: 14, color: '#344054', alignItems: 'center' }}>
          {[
            { color: '#52c41a', pct: stats.realtime, label: 'En tiempo real' },
            { color: '#b37feb', pct: stats.historical, label: 'Histórico recuperado' },
            { color: '#d9d9d9', pct: stats.empty, label: 'Sin información' },
          ].map((item, idx) => (
            <Tooltip key={idx} title={item.label}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'default' }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: item.color, flexShrink: 0 }} />
                <span style={{ fontWeight: 600, color: '#1f2937' }}>{item.pct}%</span>
              </div>
            </Tooltip>
          ))}
        </div>
      </div>

      <div style={{ borderTop: '1px solid #e5e7eb', marginTop: 12, paddingTop: 12, marginLeft: -20, marginRight: -20, paddingLeft: 20, paddingRight: 20 }} />

      <div style={{ overflowX: 'auto', overflowY: 'auto' }} data-testid="connectivity-heatmap">
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', marginLeft: DAY_LABEL_W, marginBottom: 4, gap: CELL_GAP }}>
            {timeLabels.map((_, slotIdx) => {
              const isEvenHour = slotIdx % 4 === 0;
              return (
                <div key={slotIdx} style={{
                  flex: 1,
                  minWidth: cellSize,
                  fontSize: 12,
                  color: '#8c8c8c',
                  textAlign: 'left',
                  fontFamily: "'Source Sans 3', sans-serif",
                  whiteSpace: 'nowrap',
                  overflow: 'visible',
                  visibility: isEvenHour ? 'visible' : 'hidden',
                }}>
                  {isEvenHour ? `${String(Math.floor(slotIdx / 2)).padStart(2, '0')}:00` : ''}
                </div>
              );
            })}
          </div>

          {[...connectivityData].reverse().map((day, dayIdx) => (
            <div key={dayIdx} style={{ display: 'flex', alignItems: 'center', marginBottom: CELL_GAP }}>
              <div style={{
                width: DAY_LABEL_W, flexShrink: 0,
                fontSize: 12, color: '#667085', fontWeight: 500,
                whiteSpace: 'nowrap',
                fontFamily: "'Source Sans 3', sans-serif",
              }}>
                {day[0]?.date}
              </div>
              <div style={{ display: 'flex', gap: CELL_GAP, flex: 1 }}>
                {day.map((cell, slotIdx) => (
                  <Popover key={slotIdx} content={<ConnectivityPopoverContent cell={cell} />} {...popoverProps}>
                    <div
                      data-testid={`cell-${dayIdx}-${slotIdx}`}
                      style={{
                        flex: 1,
                        minWidth: cellSize,
                        height: cellSize,
                        borderRadius: 2,
                        background: CELL_COLORS[cell.state],
                        opacity: cell.state === 'future' ? 0.35 : 1,
                        cursor: cell.state !== 'future' ? 'pointer' : 'default',
                        transition: 'all 0.15s',
                      }}
                    />
                  </Popover>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ borderTop: '1px solid #e5e7eb', marginTop: 16, paddingTop: 14, paddingBottom: 0, marginLeft: -20, marginRight: -20, paddingLeft: 20, paddingRight: 20 }}>
        <div style={{
          display: 'flex', gap: 16, fontSize: 14, color: '#667085',
          fontFamily: "'Source Sans 3', sans-serif",
          justifyContent: 'center',
        }}>
          {[
            { color: '#52c41a', label: 'En tiempo real' },
            { color: '#b37feb', label: 'Histórico recuperado' },
            { color: '#e8e8e8', label: 'Sin información' },
          ].map(l => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: l.color, flexShrink: 0 }} />
              <span>{l.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface DeviceConsoleModalProps {
  open: boolean;
  onClose: () => void;
  unitName: string;
  unitLabel?: string;
  deviceId?: string;
  defaultTab?: 'activity' | 'commands' | 'connectivity';
}

const DeviceConsoleModal: React.FC<DeviceConsoleModalProps> = ({ open, onClose, unitName, unitLabel, deviceId, defaultTab = 'activity' }) => {
  const [activeTab, setActiveTab] = useState<'activity' | 'commands' | 'connectivity'>(defaultTab);
  useEffect(() => { if (open) setActiveTab(defaultTab); }, [open, defaultTab]);
  const [selectedCommand, setSelectedCommand] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const [expandedRow] = useState<string | null>(null);

  const mockActivity = useMemo(() => generateMockActivity(), []);
  const hasActivity = mockActivity.length > 0;

  const filteredCommands = MOCK_COMMANDS.filter(cmd => {
    if (filter === 'all') return true;
    if (filter === 'pending') return cmd.status === 'pending';
    if (filter === 'sent') return cmd.status === 'sent';
    if (filter === 'error') return cmd.status === 'error';
    if (filter === 'cancelled') return cmd.status === 'cancelled';
    if (filter === 'responses') return cmd.status === 'response';
    return true;
  });

  const displayDeviceId = deviceId || '860896050410562';

  return (
    <ConfigProvider
      theme={{
        components: {
          Modal: {
            contentBg: '#ffffff',
            paddingMD: 0,
            paddingContentHorizontalLG: 0,
            padding: 0,
            paddingLG: 0,
          },
        },
      }}
    >
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={880}
      centered
      title={
        <span style={{ fontSize: 16, fontWeight: 600, fontFamily: "'Source Sans 3', sans-serif" }}>
          Consola de Dispositivo
        </span>
      }
      closeIcon={<CloseOutlined />}
      className="device-console-modal"
      rootClassName="device-console-modal-root"
      styles={{
        content: { padding: 0, overflow: 'hidden', borderRadius: 12 },
        header: { padding: '20px 20px 16px 20px', margin: 0, borderBottom: '1px solid #e5e7eb' },
        body: { padding: 0 },
      }}
      data-testid="modal-device-console"
    >
      <div style={{ display: 'flex', minHeight: 480, fontFamily: "'Source Sans 3', sans-serif" }}>
        {/* Sidebar de tabs (200px) */}
        <div style={{ width: 200, background: '#f9fafb', borderRight: '1px solid #f0f0f0', padding: '16px 0', flexShrink: 0, borderBottomLeftRadius: 8 }}>
          <div style={{ padding: '0 16px', marginBottom: 4 }}>
            <a style={{ color: '#1867FF', fontWeight: 400, fontSize: 13, textDecoration: 'none' }} data-testid="link-device-id">
              {displayDeviceId}
            </a>
          </div>
          <div style={{ padding: '0 16px', marginBottom: 16, color: '#1f2937', fontSize: 14, fontWeight: 400 }}>
            {unitLabel || unitName}
          </div>

          <div style={{ padding: '0 16px', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#1f2937' }}>
              Herramientas
            </span>
          </div>

          {([
            { key: 'commands', label: 'Comandos', Icon: Send },
            { key: 'activity', label: 'Actividad', Icon: Monitor },
            { key: 'connectivity', label: 'Conectividad', Icon: Wifi },
          ] as const).map(({ key, label, Icon }) => (
            <div
              key={key}
              data-testid={`tab-${key}`}
              onClick={() => setActiveTab(key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '8px 16px', cursor: 'pointer',
                background: activeTab === key ? '#e8e8e8' : 'transparent',
                color: '#344054',
                fontWeight: activeTab === key ? 500 : 400,
                fontSize: 14,
                borderRadius: 4,
                margin: '0 8px',
                paddingLeft: 8,
              }}
            >
              <Icon size={16} style={{ flexShrink: 0 }} />
              {label}
            </div>
          ))}
        </div>

        {/* Contenido del tab */}
        <div style={{ flex: 1, padding: '20px 24px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {activeTab === 'connectivity' && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4, color: '#1f2937' }}>
                Conectividad
              </div>
              <div style={{ fontSize: 14, color: '#667085', lineHeight: 1.5 }}>
                Visualiza si el dispositivo transmitió información en tiempo real por intervalo de 30 minutos.
              </div>
            </div>
          )}

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* TAB: ACTIVIDAD */}
            {activeTab === 'activity' && (
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: '#1f2937' }}>Actividad</div>

                {!hasActivity ? (
                  <div style={{
                    border: '1px solid #f0f0f0', borderRadius: 8, flex: 1,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description={<span style={{ color: '#667085' }}>No hay actividad disponible</span>}
                    />
                  </div>
                ) : (
                  <div style={{ flex: 1, overflow: 'auto' }}>
                    <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, overflow: 'hidden', marginBottom: 24 }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                        <thead>
                          <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                            <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: '#667085', width: 32 }}>
                              <Crosshair size={14} color="#667085" />
                            </th>
                            <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: '#667085' }}>Fecha del dispositivo</th>
                            <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: '#667085' }}>Fecha del servidor</th>
                            <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: '#667085' }}>Estado de movimiento</th>
                            <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: '#667085' }}>Señal GSM</th>
                            <th style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 500, color: '#667085', width: 36 }}>
                              <SlidersHorizontal size={14} color="#667085" />
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {mockActivity.map((record) => (
                            <tr key={record.id} style={{ borderBottom: '1px solid #f5f5f5' }} data-testid={`activity-row-${record.id}`}>
                              <td style={{ padding: '10px 12px' }}>
                                <div style={{ width: 10, height: 10, borderRadius: '50%', background: record.isHistorical ? '#b37feb' : '#52c41a' }} />
                              </td>
                              <td style={{ padding: '10px 12px', color: '#344054' }}>{formatDateTime(record.deviceTimestamp)}</td>
                              <td style={{ padding: '10px 12px', color: '#344054' }}>{formatDateTime(record.serverTimestamp)}</td>
                              <td style={{ padding: '10px 12px', color: '#344054' }}>{record.movementStatus}</td>
                              <td style={{ padding: '10px 12px', color: '#344054' }}>{record.gsmSignal} %</td>
                              <td style={{ padding: '10px 8px', textAlign: 'center' }}></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: COMANDOS */}
            {activeTab === 'commands' && (
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, color: '#1f2937' }}>Comandos</div>

                <div style={{ fontSize: 13, color: '#344054', marginBottom: 6, fontWeight: 500 }}>Enviar comando</div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                  <Select
                    placeholder="Seleccionar comando"
                    style={{ flex: 1 }}
                    value={selectedCommand}
                    onChange={setSelectedCommand}
                    allowClear
                    data-testid="select-command"
                    optionRender={(option) => {
                      const cmd = AVAILABLE_COMMANDS.find(c => c.name === option.value);
                      return (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>{option.label}</span>
                          {cmd && (
                            <Tooltip title={cmd.description}>
                              <InfoCircleOutlined style={{ color: '#8c8c8c', fontSize: 14 }} />
                            </Tooltip>
                          )}
                        </div>
                      );
                    }}
                    options={AVAILABLE_COMMANDS.map(c => ({ label: c.name, value: c.name }))}
                  />
                  <Button type="primary" data-testid="button-send-command"
                    style={{ borderRadius: 20, paddingLeft: 24, paddingRight: 24, height: 36, fontWeight: 500 }}>
                    Enviar
                  </Button>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#344054' }}>Historial de comandos</span>
                  <Dropdown
                    menu={{
                      items: FILTER_OPTIONS.map(f => ({
                        key: f.key,
                        label: f.label,
                        onClick: () => setFilter(f.key),
                      })),
                    }}
                    trigger={['click']}
                  >
                    <Button type="text" size="small" style={{ color: '#1867FF', fontSize: 13 }} data-testid="button-filter-commands">
                      {FILTER_OPTIONS.find(f => f.key === filter)?.label} <DownOutlined style={{ fontSize: 10 }} />
                    </Button>
                  </Dropdown>
                </div>

                <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, flex: 1, overflow: 'auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: '8px 12px' }}>
                    <Button type="text" icon={<ReloadOutlined />} size="small" data-testid="button-reload-commands" />
                  </div>

                  {filteredCommands.map((cmd) => (
                    <div key={cmd.id}>
                      <div
                        style={{ display: 'flex', alignItems: 'center', padding: '10px 16px', borderBottom: '1px solid #f5f5f5', fontSize: 13, gap: 12 }}
                        data-testid={`command-row-${cmd.id}`}
                      >
                        <span style={{ color: '#667085', width: 90, flexShrink: 0 }}>{cmd.time}</span>
                        <span style={{ flex: 1, color: '#344054' }}>{cmd.command} enviado por {cmd.sentBy}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                          <span
                            style={{ fontSize: 13, color: '#ff4d4f', cursor: 'pointer' }}
                            onClick={(e) => e.stopPropagation()}
                            data-testid={`button-cancel-${cmd.id}`}
                          >
                            Cancelar
                          </span>
                          <Tooltip title={`Enviado: ${cmd.time}`}>
                            <ClockCircleOutlined style={{ color: '#8c8c8c', fontSize: 14, cursor: 'pointer' }} />
                          </Tooltip>
                        </div>
                      </div>
                      {expandedRow === cmd.id && cmd.chainCommands && (
                        <div style={{ padding: '8px 16px 8px 106px', background: '#fafafa', borderBottom: '1px solid #f5f5f5' }}>
                          <div style={{ fontSize: 12, color: '#667085', marginBottom: 4 }}>Cadena de comandos:</div>
                          {cmd.chainCommands.map((chain, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#344054', padding: '2px 0' }}>
                              <span style={{ color: '#8c8c8c', width: 20 }}>{i + 1}</span>
                              <code style={{ background: '#f0f0f0', padding: '1px 6px', borderRadius: 4, fontSize: 12 }}>{chain}</code>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {filteredCommands.length === 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, padding: 40, textAlign: 'center' }}>
                      <span style={{ fontSize: 13, color: '#98a2b3', fontStyle: 'italic' }}>No hay comandos ejecutados en esta unidad.</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: CONECTIVIDAD */}
            {activeTab === 'connectivity' && (
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                <div style={{ flex: 1, overflow: 'auto', border: '1px solid #e5e7eb', borderRadius: 8, padding: 20 }}>
                  <ConnectivityHeatmap />
                </div>
                <div style={{ fontSize: 14, color: '#667085', lineHeight: 1.5, marginTop: 12, textAlign: 'left' }}>
                  La información histórica recuperada no cuenta como conectividad en tiempo real.
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </Modal>
    </ConfigProvider>
  );
};

export default DeviceConsoleModal;
```

---

## 5. Ejemplo de uso

```tsx
import { useState } from 'react';
import { Button } from 'antd';
import DeviceConsoleModal from './components/DeviceConsoleModal';

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>
        Abrir Consola
      </Button>
      <DeviceConsoleModal
        open={open}
        onClose={() => setOpen(false)}
        unitName="Camión 042"
        unitLabel="Camión 042 — Ruta Norte"
        deviceId="860896050410562"
        defaultTab="connectivity"  // 'activity' | 'commands' | 'connectivity'
      />
    </>
  );
}
```

---

## 6. Especificaciones funcionales por tab

### Tab Comandos
- Sección "Enviar comando": `Select` con 5 comandos predefinidos (cada opción muestra tooltip con descripción al hover sobre el icono `i`) + botón primario "Enviar" (pill azul `#1867FF`).
- Sección "Historial de comandos": dropdown filtro (azul `#1867FF`) con 6 opciones (Todos, Pendientes, Enviados, Con error, Cancelados, Respuestas).
- Lista scrolleable con borde redondeado: cada fila muestra hora (90px ancho fijo, gris), descripción `{comando} enviado por {email}`, link "Cancelar" rojo y reloj con tooltip.
- Estado vacío: texto centrado "No hay comandos ejecutados en esta unidad." italic, color `#98a2b3`.

### Tab Actividad
- Tabla con 6 columnas: marcador de origen (verde `#52c41a` realtime / violeta `#b37feb` histórico), Fecha del dispositivo, Fecha del servidor, Estado de movimiento, Señal GSM, configuración.
- Header con fondo `#fafafa`, color `#667085`, weight 500.
- Filas separadas por `1px solid #f5f5f5`.
- Estado vacío: componente `Empty` de antd centrado.

### Tab Conectividad
- Header con título y descripción en gris.
- Card con borde `1px #e5e7eb`, radius 8, padding 20: heatmap de 10 días × 48 slots de 30 min.
- Estadísticas top-right: 3 indicadores con porcentaje + tooltip al hover.
- Etiquetas de hora cada 4 slots (cada 2 horas pares).
- Cada celda popover-hover: estado, rango horario (20px bold), fecha completa, latencia mín/máx (sólo si hay datos), nota italic violeta para "histórico".
- Tamaño de celda dinámico (8-18px) con `ResizeObserver`.
- Leyenda inferior centrada con 3 estados.
- Footer texto: "La información histórica recuperada no cuenta como conectividad en tiempo real."

---

## 7. Notas de integración

1. **Sin Tailwind necesario**: Todos los estilos son inline/CSS-in-JS. Funciona en cualquier proyecto React.
2. **Sin Zustand/store externo**: El componente es 100% autónomo, todo el estado vive en React local.
3. **Sin backend**: Los datos son mock generados al montar (`generateMockActivity` + `generateConnectivityData` con seed determinista).
4. **Para conectar a API real**: Reemplaza `generateMockActivity()` y `generateConnectivityData(10)` por fetches a tu endpoint manteniendo el shape de `ActivityRecord[]` y `ConnectivityCell[][]`.
5. **El `ConfigProvider` interno** es necesario para anular el padding por defecto de antd Modal.
6. **No remover** las clases `device-console-modal` y `device-console-modal-root` — los CSS overrides de la sección 2 dependen de ellas.
7. **Locale**: Las fechas usan `toLocaleDateString('es-MX', ...)`. Si necesitas otro locale, cámbialo en `formatDateTime` y `generateConnectivityData`.

---

## 8. Checklist de validación pixel-perfect

- [ ] Modal abre con ancho 880px exacto, centrado vertical y horizontal.
- [ ] Border-radius 12px en todas las esquinas del modal.
- [ ] Sidebar izquierdo 200px, fondo `#f9fafb`.
- [ ] Tab activo con fondo `#e8e8e8` y radius 4px.
- [ ] Iconos: `Send`, `Monitor`, `Wifi` (Lucide) a 16px.
- [ ] Heatmap muestra 10 filas (día más reciente arriba) × 48 columnas.
- [ ] Etiquetas eje X cada 4 slots (00:00, 02:00, 04:00...).
- [ ] Celdas verdes `#52c41a` (~72%), violetas `#b37feb` (~10%), grises `#e8e8e8` (~18%).
- [ ] Slots futuros del día actual con opacidad 0.35.
- [ ] Popover al hover: 240px, hora 20px bold, fecha completa, latencia en grid 2-cols.
- [ ] Popover de "histórico" muestra nota violeta italic.
- [ ] Popover de "empty" / "future" NO muestra divisor ni latencia.
- [ ] Leyenda inferior centrada con 3 indicadores (verde, violeta, gris).
- [ ] Tab Comandos: botón "Enviar" pill azul, dropdown filtro azul `#1867FF`.
- [ ] Tab Actividad: dot verde (realtime) o violeta (histórico) por fila.
- [ ] Fuente `'Source Sans 3'` cargada y aplicada en todo.
