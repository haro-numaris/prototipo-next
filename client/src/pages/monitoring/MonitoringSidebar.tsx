import React, { useState, useMemo } from 'react';
import { Input, Button, Tag, DatePicker, Empty, Popover, Checkbox, Switch } from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  PlusOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useMonitoringStore } from '../../lib/monitoringStore';
import {
  Unidad, Evento, Zona, HistorialEntry,
  getEstadoBadge, getSeveridadColor, getStatusColor,
  formatLastReport,
} from './mockData';

interface MonitoringSidebarProps {
  unidades: Unidad[];
  eventos: Evento[];
  zonas: Zona[];
  historial: HistorialEntry[];
  onToggleHistorial: (idx: number) => void;
  onToggleAllHistorial: (visible: boolean) => void;
  onToggleZona: (id: string) => void;
}

const BusIcon: React.FC<{ color: string }> = ({ color }) => (
  <div style={{
    width: 28, height: 28, borderRadius: 6,
    background: color,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  }}>
    <svg width="16" height="16" viewBox="0 0 256 256" fill="white">
      <path d="M184,32H72A32,32,0,0,0,40,64V200a16,16,0,0,0,16,16H80a16,16,0,0,0,16-16V192h64v8a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V64A32,32,0,0,0,184,32Zm-4,144H76a8,8,0,0,1,0-16H180a8,8,0,0,1,0,16Zm-80-48a12,12,0,1,1,12-12A12,12,0,0,1,100,128Zm56,0a12,12,0,1,1,12-12A12,12,0,0,1,156,128ZM72,96V64a16,16,0,0,1,16-16h80a16,16,0,0,1,16,16V96Z"/>
    </svg>
  </div>
);

const StatusIcons: React.FC<{ estado: Unidad['estado'] }> = ({ estado }) => {
  const isActive = estado === 'Activo' || estado === 'En ruta';
  const motorColor = isActive ? '#22c55e' : '#ef4444';
  const signalColor = isActive ? '#22c55e' : '#ef4444';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        {estado === 'Detenido' ? (
          <rect x="2" y="2" width="10" height="10" rx="1" fill={motorColor} />
        ) : estado === 'Inactivo' ? (
          <>
            <rect x="3" y="2" width="3" height="10" rx="0.5" fill={motorColor} />
            <rect x="8" y="2" width="3" height="10" rx="0.5" fill={motorColor} />
          </>
        ) : (
          <polygon points="3,1 12,7 3,13" fill={motorColor} />
        )}
      </svg>
      <svg width="16" height="16" viewBox="0 0 256 256" fill={motorColor}>
        <path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34Z"/>
      </svg>
      <svg width="14" height="14" viewBox="0 0 256 256" fill={signalColor}>
        <path d="M140,200a12,12,0,1,1-12-12A12,12,0,0,1,140,200ZM176,56.44A107.08,107.08,0,0,0,80,56.44a8,8,0,1,0,10,12.48,91.08,91.08,0,0,1,76,0,8,8,0,1,0,10-12.48Zm-16.75,33.5a75.09,75.09,0,0,0-62.5,0,8,8,0,1,0,6.66,14.54,59.05,59.05,0,0,1,49.18,0,8,8,0,0,0,6.66-14.54Zm-16.75,33.5a43.12,43.12,0,0,0-29,0,8,8,0,0,0,5.34,15.08,27.07,27.07,0,0,1,18.32,0,8,8,0,0,0,5.34-15.08Z"/>
      </svg>
    </div>
  );
};

const TelematicaTab: React.FC<{ unidad: Unidad | undefined }> = ({ unidad }) => {
  if (!unidad) {
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        <Empty description="Selecciona una unidad para ver sus datos telemáticos" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </div>
    );
  }

  const badge = getEstadoBadge(unidad.estado);

  const sections = [
    {
      title: 'Posición',
      icon: <svg width="20" height="20" viewBox="0 0 256 256" fill="#22c55e"><circle cx="128" cy="128" r="80"/></svg>,
      fields: [
        { label: 'Última posición', value: formatLastReport(unidad.lastReportMinutes), sub: true },
        { label: 'Ubicación', value: `${unidad.position[0].toFixed(4)}, ${unidad.position[1].toFixed(4)}` },
        { label: 'Estado', value: unidad.estado, badge: true },
      ],
    },
    {
      title: 'Telemetría',
      icon: <svg width="20" height="20" viewBox="0 0 256 256" fill="#3b82f6"><path d="M207.06,80.67A111.24,111.24,0,0,0,128,48h0A111.24,111.24,0,0,0,48.94,80.67,111.56,111.56,0,0,0,16,176a8,8,0,0,0,8,8H232a8,8,0,0,0,8-8A111.56,111.56,0,0,0,207.06,80.67ZM128,120a8,8,0,0,1,8,8v16a8,8,0,0,1-16,0V128A8,8,0,0,1,128,120Z"/></svg>,
      fields: [
        { label: 'Velocidad', value: `${unidad.speed} km/h` },
        { label: 'Temperatura', value: `${unidad.temperature}°C` },
        { label: 'Odómetro', value: `${unidad.odometer.toLocaleString()} km` },
      ],
    },
    {
      title: 'Dispositivo',
      icon: <svg width="20" height="20" viewBox="0 0 256 256" fill="#6b7280"><path d="M208,40H48A24,24,0,0,0,24,64V176a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V64A24,24,0,0,0,208,40Zm8,136a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V64a8,8,0,0,1,8-8H208a8,8,0,0,1,8,8Zm-48,48a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,224Z"/></svg>,
      fields: [
        { label: 'Identificador', value: unidad.deviceImei.slice(0, 15), link: true },
        { label: 'Fabricante', value: unidad.deviceManufacturer },
        { label: 'Modelo', value: unidad.deviceModel },
      ],
    },
  ];

  return (
    <div style={{ padding: 24, overflowY: 'auto', flex: 1 }}>
      {sections.map((section, sIdx) => (
        <div key={section.title} style={{
          ...(sIdx > 0 ? { borderTop: '1px solid #f0f0f0', paddingTop: 16, marginTop: 16 } : {}),
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            {section.icon}
            <span style={{ fontSize: 16, fontWeight: 600, color: '#262626' }}>{section.title}</span>
          </div>
          {section.fields.map(field => (
            <div key={field.label} style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#262626', flex: 1 }}>{field.label}</span>
              <div style={{ fontSize: 14, fontWeight: field.link ? 600 : 400, color: field.link ? '#1867ff' : '#595959' }}>
                {field.badge ? (
                  <Tag style={{ background: badge.bg, color: badge.color, border: `1px solid ${badge.color}`, fontWeight: 500, borderRadius: 12, padding: '2px 12px' }}>{field.value}</Tag>
                ) : (
                  <span>{field.value}</span>
                )}
                {field.sub && (
                  <span style={{ fontSize: 12, color: '#9ca3af', marginLeft: 4 }}>
                    / {formatLastReport(unidad.lastReportMinutes)}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      ))}

      <div style={{
        borderTop: '1px solid #f0f0f0',
        paddingTop: 16,
        marginTop: 16,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        <svg width="20" height="20" viewBox="0 0 256 256" fill={unidad.lastReportMinutes <= 30 ? '#22c55e' : '#9ca3af'}>
          <path d="M140,200a12,12,0,1,1-12-12A12,12,0,0,1,140,200ZM176,56.44A107.08,107.08,0,0,0,80,56.44a8,8,0,1,0,10,12.48,91.08,91.08,0,0,1,76,0,8,8,0,1,0,10-12.48Zm-16.75,33.5a75.09,75.09,0,0,0-62.5,0,8,8,0,1,0,6.66,14.54,59.05,59.05,0,0,1,49.18,0,8,8,0,0,0,6.66-14.54Zm-16.75,33.5a43.12,43.12,0,0,0-29,0,8,8,0,0,0,5.34,15.08,27.07,27.07,0,0,1,18.32,0,8,8,0,0,0,5.34-15.08Z"/>
        </svg>
        <span style={{ fontSize: 14, fontWeight: 500, color: unidad.lastReportMinutes <= 30 ? '#22c55e' : '#9ca3af' }}>
          {unidad.lastReportMinutes <= 30 ? 'Conectado' : 'Sin conexión'}
        </span>
      </div>
    </div>
  );
};

const UnidadTab: React.FC<{ unidad: Unidad | undefined }> = ({ unidad }) => {
  if (!unidad) {
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        <Empty description="Selecciona una unidad" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </div>
    );
  }

  const fields = [
    { label: 'Nombre', value: unidad.nombre },
    { label: 'ID', value: unidad.id },
    { label: 'Estado', value: unidad.estado },
    { label: 'Ignición', value: unidad.ignition ? 'Encendido' : 'Apagado' },
    { label: 'Batería', value: `${unidad.battery}%` },
    { label: 'Dirección', value: `${unidad.heading}°` },
  ];

  return (
    <div style={{ padding: '16px 24px' }}>
      {fields.map(item => (
        <div key={item.label} style={{ display: 'flex', gap: 16, padding: '8px 0' }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: '#262626', minWidth: 160 }}>{item.label}</span>
          <span style={{ fontSize: 15, fontWeight: 400, color: '#595959' }}>{item.value}</span>
        </div>
      ))}
    </div>
  );
};

const EventosTab: React.FC<{ eventos: Evento[]; unidadId: string | null }> = ({ eventos, unidadId }) => {
  const [search, setSearch] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterSeveridades, setFilterSeveridades] = useState<string[]>([]);
  const [filterEstados, setFilterEstados] = useState<string[]>([]);

  const filtered = useMemo(() => {
    let evts = unidadId ? eventos.filter(e => e.unidadId === unidadId) : eventos;
    if (search) evts = evts.filter(e => e.evento.toLowerCase().includes(search.toLowerCase()));
    if (filterSeveridades.length) evts = evts.filter(e => filterSeveridades.includes(e.severidad));
    if (filterEstados.length) evts = evts.filter(e => filterEstados.includes(e.status));
    return evts;
  }, [eventos, unidadId, search, filterSeveridades, filterEstados]);

  const filterContent = (
    <div style={{ width: 260 }}>
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: '#374151' }}>Estado</div>
        <Checkbox.Group value={filterEstados} onChange={(v) => setFilterEstados(v as string[])}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {['Abierto', 'En progreso', 'Cerrado'].map(e => <Checkbox key={e} value={e}>{e}</Checkbox>)}
          </div>
        </Checkbox.Group>
      </div>
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: '#374151' }}>Severidad</div>
        <Checkbox.Group value={filterSeveridades} onChange={(v) => setFilterSeveridades(v as string[])}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {['Alta', 'Media', 'Baja', 'Informativa'].map(s => <Checkbox key={s} value={s}>{s}</Checkbox>)}
          </div>
        </Checkbox.Group>
      </div>
      <Button type="link" size="small" onClick={() => { setFilterSeveridades([]); setFilterEstados([]); }}>
        Limpiar filtros
      </Button>
    </div>
  );

  const OCTAGON_PATH = 'M17.5625 0C18.0923 0.00226949 18.5995 0.213763 18.9746 0.587891L25.4121 7.02539C25.7862 7.40054 25.9977 7.90769 26 8.4375V17.5625C25.9977 18.0923 25.7862 18.5995 25.4121 18.9746L18.9746 25.4121C18.5995 25.7862 18.0923 25.9977 17.5625 26H8.4375C7.90769 25.9977 7.40054 25.7862 7.02539 25.4121L0.587891 18.9746C0.213763 18.5995 0.00226949 18.0923 0 17.5625V8.4375C0.00226949 7.90769 0.213763 7.40054 0.587891 7.02539L7.02539 0.587891C7.40054 0.213763 7.90769 0.00226949 8.4375 0H17.5625Z';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '12px 16px', display: 'flex', gap: 12, alignItems: 'center', borderBottom: '1px solid #f0f0f0' }}>
        <Input
          prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          placeholder="Buscar evento..."
          size="small"
          value={search}
          onChange={e => setSearch(e.target.value)}
          allowClear
          style={{ height: 40 }}
          data-testid="input-search-events"
        />
        <Popover content={filterContent} trigger="click" open={filterOpen} onOpenChange={setFilterOpen} placement="bottomRight">
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            border: filterOpen ? '2px solid #1867ff' : '1px solid #d7dde5',
            background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', flexShrink: 0,
          }}
            data-testid="button-filter-events"
          >
            <FilterOutlined style={{ color: '#6b7280' }} />
          </div>
        </Popover>
      </div>

      <div style={{
        display: 'flex', height: 40, background: '#fafafa',
        borderBottom: '1px solid #f0f0f0', alignItems: 'center',
        fontSize: 14, fontWeight: 600, color: '#262626',
      }}>
        <div style={{ width: 64, padding: '0 18px', flexShrink: 0 }}>Sev.</div>
        <div style={{ width: 160, padding: '0 18px', flexShrink: 0 }}>Evento</div>
        <div style={{ flex: 1, padding: '0 18px' }}>Estado</div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {filtered.length === 0 ? (
          <Empty description="Sin eventos" style={{ marginTop: 40 }} image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          filtered.map(evt => {
            const sev = getSeveridadColor(evt.severidad);
            const st = getStatusColor(evt.status);
            return (
              <div
                key={evt.id}
                data-testid={`event-row-${evt.id}`}
                style={{
                  display: 'flex',
                  height: 60,
                  alignItems: 'center',
                  borderBottom: '1px solid #f0f0f0',
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                onMouseLeave={e => (e.currentTarget.style.background = '#fff')}
              >
                <div style={{ width: 64, padding: '0 18px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="32" height="32" viewBox="-2 -2 30 30">
                    <path d={OCTAGON_PATH} fill={sev.bg} stroke="transparent" strokeWidth="2"/>
                  </svg>
                </div>
                <div style={{ width: 160, padding: '0 18px', flexShrink: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1867ff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {evt.evento}
                  </div>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                    {dayjs(evt.fechaCreacion).format('DD/MM/YYYY HH:mm')}
                  </div>
                </div>
                <div style={{ flex: 1, padding: '0 18px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <Tag style={{
                    background: sev.bg, color: sev.text,
                    border: 'none', fontSize: 12, fontWeight: 400,
                    borderRadius: 12, padding: '4px 12px',
                    lineHeight: '16px', width: 'fit-content',
                  }}>
                    {evt.severidad}
                  </Tag>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <svg width="12" height="12" viewBox="0 0 22 22">
                      <rect width="22" height="22" rx="4" fill={st.dot} />
                    </svg>
                    <span style={{ fontSize: 14, fontWeight: 400, color: '#252525' }}>{evt.status}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

const HistorialTab: React.FC<{
  historial: HistorialEntry[];
  onToggle: (idx: number) => void;
  onToggleAll: (visible: boolean) => void;
}> = ({ historial, onToggle, onToggleAll }) => {
  const allVisible = historial.every(h => h.visible);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f0f0f0' }}>
        <DatePicker picker="month" size="small" defaultValue={dayjs()} style={{ width: 160 }} data-testid="picker-historial-month" />
        <Button
          type="link"
          size="small"
          onClick={() => onToggleAll(!allVisible)}
          style={{ color: '#1867ff', fontSize: 14 }}
          data-testid="button-toggle-all-historial"
        >
          {allVisible ? 'Deseleccionar todo' : 'Seleccionar todo'}
        </Button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {historial.map((entry, idx) => (
          <div
            key={entry.date}
            data-testid={`historial-row-${idx}`}
            onClick={() => onToggle(idx)}
            style={{
              display: 'flex',
              alignItems: 'center',
              height: 60,
              padding: '0 16px',
              borderBottom: '1px solid #f0f0f0',
              cursor: 'pointer',
              background: entry.visible ? '#e4edff' : '#fff',
              borderLeft: entry.visible ? '4px solid #1f6bff' : '4px solid transparent',
              gap: 12,
              transition: 'background 0.15s',
            }}
          >
            <div style={{ color: entry.visible ? '#1867ff' : '#d1d5db' }}>
              <svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor">
                {entry.visible ? (
                  <path d="M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,123.97,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z"/>
                ) : (
                  <path d="M53.92,34.62A8,8,0,1,0,42.08,45.38L61.32,66.55C25,88.84,9.38,123.2,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208a128.18,128.18,0,0,0,52.07-10.83l22,24.21a8,8,0,1,0,11.85-10.76Zm74.08,99a40,40,0,0,1-51.06-48.3Z"/>
                )}
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#1f2937' }}>
                {dayjs(entry.date).format('DD [de] MMMM')}
              </div>
              <div style={{ fontSize: 12, color: '#9ca3af' }}>{entry.dayOfWeek}</div>
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#374151' }}>
              {entry.distance} km
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const UnidadesSectionSidebar: React.FC<{
  unidades: Unidad[];
  eventos: Evento[];
  historial: HistorialEntry[];
  onToggleHistorial: (idx: number) => void;
  onToggleAllHistorial: (visible: boolean) => void;
}> = ({ unidades, eventos, historial, onToggleHistorial, onToggleAllHistorial }) => {
  const { selectedUnidadId, setSelectedUnidadId, activeTab, setActiveTab } = useMonitoringStore();
  const [searchText, setSearchText] = useState('');
  const [searchExpanded, setSearchExpanded] = useState(false);

  const selectedUnit = unidades.find(u => u.id === selectedUnidadId);

  const tabs: { key: 'telematica' | 'unidad' | 'eventos' | 'historial'; label: string }[] = [
    { key: 'telematica', label: 'Telemática' },
    { key: 'unidad', label: 'Unidad' },
    { key: 'eventos', label: 'Eventos' },
    { key: 'historial', label: 'Historial' },
  ];

  const filteredUnits = useMemo(() => {
    if (!searchText) return unidades;
    return unidades.filter(u => u.nombre.toLowerCase().includes(searchText.toLowerCase()));
  }, [unidades, searchText]);

  const stats = useMemo(() => ({
    activo: unidades.filter(u => u.estado === 'Activo').length,
    inactivo: unidades.filter(u => u.estado === 'Inactivo').length,
    enRuta: unidades.filter(u => u.estado === 'En ruta').length,
    detenido: unidades.filter(u => u.estado === 'Detenido').length,
  }), [unidades]);

  if (!selectedUnidadId) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: 18, fontWeight: 400, lineHeight: '24px', color: '#262626' }}>Unidades</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                onClick={() => setSearchExpanded(!searchExpanded)}
                style={{
                  width: searchExpanded ? 160 : 40, height: 40,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', transition: 'width 0.2s',
                  overflow: 'hidden',
                }}
              >
                {searchExpanded ? (
                  <Input
                    prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
                    placeholder="Buscar..."
                    size="small"
                    value={searchText}
                    onChange={e => setSearchText(e.target.value)}
                    allowClear
                    autoFocus
                    onBlur={() => { if (!searchText) setSearchExpanded(false); }}
                    style={{ height: 40 }}
                    data-testid="input-search-units"
                  />
                ) : (
                  <svg width="16" height="16" viewBox="0 0 256 256" fill="#6b7280">
                    <path d="M229.66,218.34l-50.06-50.06a88.21,88.21,0,1,0-11.32,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"/>
                  </svg>
                )}
              </div>
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                border: '1px solid #d7dde5', background: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', position: 'relative',
              }}>
                <FilterOutlined style={{ color: '#6b7280' }} />
              </div>
              <div
                style={{
                  width: 36, height: 36, borderRadius: 8,
                  background: '#1867ff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer',
                }}
                data-testid="button-add-unit"
              >
                <PlusOutlined style={{ color: '#fff', fontSize: 16, fontWeight: 700 }} />
              </div>
            </div>
          </div>
        </div>

        <div style={{
          display: 'flex', height: 40, background: '#fafafa',
          borderBottom: '1px solid #f0f0f0', alignItems: 'center',
          fontSize: 14, fontWeight: 600,
        }}>
          <div style={{ width: 170, padding: '0 16px' }}>Unidad</div>
          <div style={{ width: 160, padding: '0 8px' }}>Última posición</div>
          <div style={{ width: 90, padding: '0 8px', textAlign: 'center' }}>Estado</div>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', padding: '0 8px' }}>
            <SettingOutlined style={{ color: '#6b7280', fontSize: 16, cursor: 'pointer' }} />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filteredUnits.map(unit => {
            const badge = getEstadoBadge(unit.estado);
            const busColor = (unit.estado === 'Activo' || unit.estado === 'En ruta') ? '#22c55e'
              : (unit.estado === 'Inactivo' || unit.estado === 'Detenido') ? '#ef4444' : '#6b7280';
            const isSelected = selectedUnidadId === unit.id;
            return (
              <div
                key={unit.id}
                data-testid={`unit-row-${unit.id}`}
                onClick={() => { setSelectedUnidadId(unit.id); setActiveTab('telematica'); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  height: 60,
                  borderBottom: '1px solid #f0f0f0',
                  cursor: 'pointer',
                  background: isSelected ? '#e4edff' : '#fff',
                  borderLeft: isSelected ? '4px solid #1f6bff' : '4px solid transparent',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#f9fafb'; }}
                onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = '#fff'; }}
              >
                <div style={{ width: 170, padding: '0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <BusIcon color={busColor} />
                  <span style={{ color: '#2563eb', fontWeight: 600, fontSize: 14, cursor: 'pointer', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {unit.nombre}
                  </span>
                </div>
                <div style={{ width: 160, padding: '0 8px' }}>
                  <div style={{ color: '#1f2937', fontWeight: 600, fontSize: 14 }}>
                    {new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div style={{ color: '#9ca3af', fontSize: 10 }}>
                    / {formatLastReport(unit.lastReportMinutes)}
                  </div>
                </div>
                <div style={{ width: 90, padding: '0 8px', display: 'flex', justifyContent: 'center' }}>
                  <StatusIcons estado={unit.estado} />
                </div>
              </div>
            );
          })}
        </div>

        <div style={{
          height: 80,
          borderTop: '1px solid #e5e7eb',
          padding: '12px 16px',
          background: '#ffffff',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 12,
          fontSize: 13,
          color: '#6b7280',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }} />
            <span>Activo: <strong style={{ color: '#111827' }}>{stats.activo}</strong></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444' }} />
            <span>Inactivo: <strong style={{ color: '#111827' }}>{stats.inactivo}</strong></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6' }} />
            <span>En ruta: <strong style={{ color: '#111827' }}>{stats.enRuta}</strong></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#eab308' }} />
            <span>Detenido: <strong style={{ color: '#111827' }}>{stats.detenido}</strong></span>
          </div>
          <span style={{ marginLeft: 'auto', fontWeight: 600, color: '#111827' }}>
            Total: {unidades.length}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '8px 16px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Button type="text" size="small" onClick={() => setSelectedUnidadId(null)} data-testid="button-back-units"
          style={{ color: '#6b7280' }}
        >
          ←
        </Button>
        <span style={{ fontWeight: 600, fontSize: 16, color: '#262626' }}>{selectedUnit?.nombre}</span>
      </div>

      <div style={{
        height: 56,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        borderBottom: '1px solid #e5e7eb',
        background: '#ffffff',
      }}>
        {tabs.map(tab => {
          const isActive = activeTab === tab.key;
          return (
            <div
              key={tab.key}
              data-testid={`tab-${tab.key}`}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '16px 0',
                fontSize: 14,
                lineHeight: '1.5',
                fontWeight: isActive ? 600 : 400,
                color: isActive ? '#111827' : '#6b7280',
                cursor: 'pointer',
                position: 'relative',
              }}
            >
              {tab.label}
              {isActive && (
                <div style={{
                  position: 'absolute',
                  bottom: -1,
                  left: 0,
                  right: 0,
                  height: 3,
                  background: '#3b82f6',
                  borderRadius: '3px 3px 0 0',
                }} />
              )}
            </div>
          );
        })}
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {activeTab === 'telematica' && <TelematicaTab unidad={selectedUnit} />}
        {activeTab === 'unidad' && <UnidadTab unidad={selectedUnit} />}
        {activeTab === 'eventos' && <EventosTab eventos={eventos} unidadId={selectedUnidadId} />}
        {activeTab === 'historial' && <HistorialTab historial={historial} onToggle={onToggleHistorial} onToggleAll={onToggleAllHistorial} />}
      </div>
    </div>
  );
};

const EventosSectionSidebar: React.FC<{ eventos: Evento[] }> = ({ eventos }) => (
  <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
    <div style={{
      padding: 16,
      borderBottom: '1px solid #f0f0f0',
      boxShadow: '0 20px 45px rgba(15, 23, 42, 0.22)',
      position: 'relative',
      zIndex: 2,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 18, fontWeight: 400, lineHeight: '24px', color: '#262626' }}>Eventos</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
          }}>
            <SearchOutlined style={{ color: '#6b7280', fontSize: 16 }} />
          </div>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            border: '1px solid #d7dde5', background: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
          }}>
            <FilterOutlined style={{ color: '#6b7280' }} />
          </div>
        </div>
      </div>
    </div>
    <EventosTab eventos={eventos} unidadId={null} />
  </div>
);

const ZonasSectionSidebar: React.FC<{ zonas: Zona[]; onToggle: (id: string) => void }> = ({ zonas, onToggle }) => {
  const [search, setSearch] = useState('');
  const filtered = zonas.filter(z => !search || z.nombre.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: 16, borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <span style={{ fontSize: 18, fontWeight: 400, lineHeight: '24px', color: '#262626' }}>Zonas</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
            }}>
              <SearchOutlined style={{ color: '#6b7280', fontSize: 16 }} />
            </div>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              border: '1px solid #d7dde5', background: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
            }}>
              <FilterOutlined style={{ color: '#6b7280' }} />
            </div>
          </div>
        </div>
      </div>

      <div style={{
        display: 'flex', height: 40, background: '#fafafa',
        borderBottom: '1px solid #f0f0f0', alignItems: 'center',
        fontSize: 14, fontWeight: 600,
      }}>
        <div style={{ flex: 1, padding: '0 16px' }}>Zona</div>
        <div style={{ width: 80, padding: '0 8px', textAlign: 'center' }}>Visible</div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {filtered.map(zona => (
          <div
            key={zona.id}
            data-testid={`zone-row-${zona.id}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              height: 60,
              borderBottom: '1px solid #f0f0f0',
              transition: 'background 0.15s, transform 0.1s',
              cursor: 'pointer',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#f9fafb'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#fff'; }}
          >
            <div style={{ flex: 1, padding: '0 16px', display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <div style={{ width: 14, height: 14, borderRadius: 3, background: zona.color, flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: '#2563eb', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {zona.nombre}
                </div>
                <div style={{ fontSize: 12, color: '#9ca3af', display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {zona.etiquetas.slice(0, 3).map(t => (
                    <span key={t} style={{ background: '#dbeafe', color: '#2563eb', padding: '1px 6px', borderRadius: 4, fontSize: 11 }}>{t}</span>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ width: 80, display: 'flex', justifyContent: 'center' }}>
              <Switch
                size="small"
                checked={zona.visible}
                onChange={() => onToggle(zona.id)}
                data-testid={`toggle-zone-${zona.id}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MonitoringSidebar: React.FC<MonitoringSidebarProps> = ({
  unidades, eventos, zonas, historial,
  onToggleHistorial, onToggleAllHistorial, onToggleZona,
}) => {
  const { activeSection } = useMonitoringStore();

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {activeSection === 'unidades' && (
        <UnidadesSectionSidebar
          unidades={unidades}
          eventos={eventos}
          historial={historial}
          onToggleHistorial={onToggleHistorial}
          onToggleAllHistorial={onToggleAllHistorial}
        />
      )}
      {activeSection === 'eventos' && <EventosSectionSidebar eventos={eventos} />}
      {activeSection === 'zonas' && <ZonasSectionSidebar zonas={zonas} onToggle={onToggleZona} />}
    </div>
  );
};

export default MonitoringSidebar;
