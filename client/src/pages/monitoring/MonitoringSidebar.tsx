import React, { useState, useMemo } from 'react';
import { Input, Button, Tag, DatePicker, Tooltip, Empty, Popover, Checkbox } from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
} from '@ant-design/icons';
import {
  Wifi, WifiOff, Navigation, PauseCircle, Power, Gauge,
  Thermometer, MapPin, Clock, Eye, EyeOff, Activity,
} from 'lucide-react';
import dayjs from 'dayjs';
import { useMonitoringStore } from '../../lib/monitoringStore';
import {
  Unidad, Evento, Zona, HistorialEntry,
  getEstadoBadge, getSeveridadColor, getMarkerColor, getStatusColor,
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

const TelematicaTab: React.FC<{ unidad: Unidad | undefined }> = ({ unidad }) => {
  if (!unidad) {
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        <Empty description="Selecciona una unidad para ver sus datos telemáticos" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </div>
    );
  }

  const markerColor = getMarkerColor(unidad.lastReportMinutes);
  const badge = getEstadoBadge(unidad.estado);

  const dataItems = [
    { label: 'Posición', value: formatLastReport(unidad.lastReportMinutes), icon: <Clock size={16} color="#6b7280" /> },
    { label: 'Coordenadas', value: `${unidad.position[0].toFixed(4)}, ${unidad.position[1].toFixed(4)}`, icon: <MapPin size={16} color="#6b7280" /> },
    { label: 'Estado', value: <Tag style={{ background: badge.bg, color: badge.color, border: 'none', fontWeight: 500 }}>{unidad.estado}</Tag>, icon: <Activity size={16} color="#6b7280" /> },
    { label: 'Velocidad', value: `${unidad.speed} km/h`, icon: <Gauge size={16} color="#6b7280" /> },
    { label: 'Temperatura', value: `${unidad.temperature}°C`, icon: <Thermometer size={16} color="#6b7280" /> },
    { label: 'Odómetro', value: `${unidad.odometer.toLocaleString()} km`, icon: <Navigation size={16} color="#6b7280" /> },
  ];

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, padding: 12, background: '#fafafa', borderRadius: 8 }}>
        <div style={{
          width: 40, height: 40, borderRadius: '50%',
          background: markerColor, border: '3px solid #1867ff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {unidad.estado === 'En ruta' ? (
            <Navigation size={18} color="#fff" style={{ transform: `rotate(${unidad.heading}deg)` }} />
          ) : unidad.estado === 'Detenido' ? (
            <PauseCircle size={18} color="#fff" />
          ) : (
            <Power size={18} color="#fff" />
          )}
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 15, color: '#111827' }}>{unidad.nombre}</div>
          <div style={{ fontSize: 12, color: '#6b7280' }}>IMEI: {unidad.deviceImei.slice(0, 15)}</div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {dataItems.map((item) => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#6b7280', fontSize: 13 }}>
              {item.icon}
              {item.label}
            </div>
            <div style={{ fontWeight: 500, fontSize: 13, color: '#111827' }}>{item.value}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 16, padding: 12, background: '#f9fafb', borderRadius: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Dispositivo</div>
        <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 4 }}>
          <span style={{ color: '#111827', fontWeight: 500 }}>{unidad.deviceManufacturer}</span> — {unidad.deviceModel}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#6b7280' }}>
          {unidad.lastReportMinutes <= 30 ? (
            <><Wifi size={14} color="#48bc19" /> Conectado</>
          ) : (
            <><WifiOff size={14} color="#ff4446" /> Sin conexión</>
          )}
        </div>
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

  return (
    <div style={{ padding: 16 }}>
      <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 16 }}>Información de la unidad</div>
      {[
        { label: 'Nombre', value: unidad.nombre },
        { label: 'ID', value: unidad.id },
        { label: 'Estado', value: unidad.estado },
        { label: 'Ignición', value: unidad.ignition ? 'Encendido' : 'Apagado' },
        { label: 'Batería', value: `${unidad.battery}%` },
        { label: 'Dirección', value: `${unidad.heading}°` },
      ].map(item => (
        <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f3f4f6', fontSize: 13 }}>
          <span style={{ color: '#6b7280' }}>{item.label}</span>
          <span style={{ fontWeight: 500, color: '#111827' }}>{item.value}</span>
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '12px 16px', display: 'flex', gap: 8, borderBottom: '1px solid #f0f0f0' }}>
        <Input
          prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          placeholder="Buscar evento..."
          size="small"
          value={search}
          onChange={e => setSearch(e.target.value)}
          allowClear
          data-testid="input-search-events"
        />
        <Popover content={filterContent} trigger="click" open={filterOpen} onOpenChange={setFilterOpen} placement="bottomRight">
          <Button size="small" icon={<FilterOutlined />} data-testid="button-filter-events">
            Filtrar
          </Button>
        </Popover>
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
                  padding: '10px 16px',
                  borderBottom: '1px solid #f5f5f5',
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#fafafa')}
                onMouseLeave={e => (e.currentTarget.style.background = '#fff')}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: st.dot, flexShrink: 0 }} />
                    <span style={{ fontWeight: 500, fontSize: 13, color: '#111827' }}>{evt.evento}</span>
                  </div>
                  <Tag style={{ background: sev.bg, color: sev.text, border: `1px solid ${sev.border}`, fontSize: 11, lineHeight: '18px', padding: '0 6px', borderRadius: 4 }}>
                    {evt.severidad}
                  </Tag>
                </div>
                <div style={{ fontSize: 12, color: '#6b7280', paddingLeft: 12 }}>
                  {dayjs(evt.fechaCreacion).format('DD MMM YYYY, HH:mm')} · {evt.responsable}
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
              padding: '10px 16px',
              borderBottom: '1px solid #f5f5f5',
              cursor: 'pointer',
              background: entry.visible ? '#F0F5FF' : '#fff',
              gap: 12,
            }}
          >
            <div style={{ color: entry.visible ? '#1867FF' : '#d1d5db' }}>
              {entry.visible ? <Eye size={16} /> : <EyeOff size={16} />}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>
                {dayjs(entry.date).format('DD [de] MMMM')}
              </div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>{entry.dayOfWeek}</div>
            </div>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>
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

  const selectedUnit = unidades.find(u => u.id === selectedUnidadId);

  const tabs = [
    { key: 'telematica' as const, label: 'Telemática' },
    { key: 'unidad' as const, label: 'Unidad' },
    { key: 'eventos' as const, label: 'Eventos' },
    { key: 'historial' as const, label: 'Historial' },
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
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #e8e8e8' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontWeight: 600, fontSize: 16 }}>Unidades</span>
            <div style={{ display: 'flex', gap: 4 }}>
              <Button type="text" size="small" icon={<SearchOutlined />} />
              <Button type="text" size="small" icon={<FilterOutlined />} />
            </div>
          </div>
          <Input
            prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
            placeholder="Buscar unidad..."
            size="small"
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            allowClear
            data-testid="input-search-units"
          />
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filteredUnits.map(unit => {
            const badge = getEstadoBadge(unit.estado);
            const markerColor = getMarkerColor(unit.lastReportMinutes);
            return (
              <div
                key={unit.id}
                data-testid={`unit-row-${unit.id}`}
                onClick={() => { setSelectedUnidadId(unit.id); setActiveTab('telematica'); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '10px 16px',
                  borderBottom: '1px solid #f5f5f5',
                  cursor: 'pointer',
                  gap: 10,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#fafafa')}
                onMouseLeave={e => (e.currentTarget.style.background = '#fff')}
              >
                <div style={{
                  width: 10, height: 10, borderRadius: '50%',
                  background: markerColor,
                  flexShrink: 0,
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 500, fontSize: 13, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {unit.nombre}
                  </div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>
                    {formatLastReport(unit.lastReportMinutes)}
                  </div>
                </div>
                <Tag style={{ background: badge.bg, color: badge.color, border: 'none', fontSize: 11, borderRadius: 4, padding: '0 6px', lineHeight: '20px' }}>
                  {unit.estado}
                </Tag>
              </div>
            );
          })}
        </div>

        <div style={{
          borderTop: '1px solid #e8e8e8',
          padding: '8px 16px',
          display: 'flex',
          gap: 8,
          fontSize: 11,
          color: '#6b7280',
          background: '#fafafa',
          flexWrap: 'wrap',
        }}>
          <span>Activo: <strong>{stats.activo}</strong></span>
          <span>Inactivo: <strong>{stats.inactivo}</strong></span>
          <span>En ruta: <strong>{stats.enRuta}</strong></span>
          <span>Detenido: <strong>{stats.detenido}</strong></span>
          <span style={{ marginLeft: 'auto' }}>Total: <strong>{unidades.length}</strong></span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '8px 16px', borderBottom: '1px solid #e8e8e8', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Button type="text" size="small" onClick={() => setSelectedUnidadId(null)} data-testid="button-back-units">
          ←
        </Button>
        <span style={{ fontWeight: 600, fontSize: 14 }}>{selectedUnit?.nombre}</span>
      </div>

      <div style={{
        display: 'flex',
        borderBottom: '1px solid #e8e8e8',
        background: '#fafafa',
      }}>
        {tabs.map(tab => (
          <div
            key={tab.key}
            data-testid={`tab-${tab.key}`}
            onClick={() => setActiveTab(tab.key)}
            style={{
              flex: 1,
              textAlign: 'center',
              padding: '8px 4px',
              fontSize: 13,
              fontWeight: activeTab === tab.key ? 600 : 400,
              color: activeTab === tab.key ? '#1867FF' : '#6b7280',
              borderBottom: activeTab === tab.key ? '2px solid #1867FF' : '2px solid transparent',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {tab.label}
          </div>
        ))}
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
    <div style={{ padding: '12px 16px', borderBottom: '1px solid #e8e8e8' }}>
      <div style={{ fontWeight: 600, fontSize: 16 }}>Eventos</div>
    </div>
    <EventosTab eventos={eventos} unidadId={null} />
  </div>
);

const ZonasSectionSidebar: React.FC<{ zonas: Zona[]; onToggle: (id: string) => void }> = ({ zonas, onToggle }) => {
  const [search, setSearch] = useState('');
  const filtered = zonas.filter(z => !search || z.nombre.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid #e8e8e8' }}>
        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>Zonas</div>
        <Input
          prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          placeholder="Buscar zona..."
          size="small"
          value={search}
          onChange={e => setSearch(e.target.value)}
          allowClear
          data-testid="input-search-zones"
        />
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {filtered.map(zona => (
          <div
            key={zona.id}
            data-testid={`zone-row-${zona.id}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 16px',
              borderBottom: '1px solid #f5f5f5',
              gap: 10,
            }}
          >
            <div style={{ width: 14, height: 14, borderRadius: 3, background: zona.color, flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 500, fontSize: 13, color: '#111827', textTransform: 'uppercase', letterSpacing: 0.3 }}>
                {zona.nombre}
              </div>
              <div style={{ fontSize: 12, color: '#9ca3af' }}>
                {zona.vehicleCount} vehículos · {zona.etiquetas.join(', ')}
              </div>
            </div>
            <Tooltip title={zona.visible ? 'Ocultar' : 'Mostrar'}>
              <Button
                type="text"
                size="small"
                onClick={() => onToggle(zona.id)}
                icon={zona.visible ? <Eye size={16} color="#1867FF" /> : <EyeOff size={16} color="#9ca3af" />}
                data-testid={`toggle-zone-${zona.id}`}
              />
            </Tooltip>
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
