import React, { useState, useMemo, useCallback } from 'react';
import { Layout } from 'antd';
import { MapContainer, TileLayer, Marker, Popup, Circle, Tooltip as LTooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useMonitoringStore } from '../../lib/monitoringStore';
import {
  generateUnidades, generateEventos, generateZonas, generateHistorial,
  getMarkerColor, getSeveridadColor, getEstadoBadge,
  Unidad, Evento, Zona, HistorialEntry,
} from './mockData';
import CollapsibleMenu from './CollapsibleMenu';
import MonitoringSidebar from './MonitoringSidebar';
import MapToolbar from './MapToolbar';
import DeviceConsoleModal from './DeviceConsoleModal';

const OCTAGON_PATH = 'M17.5625 0C18.0923 0.00226949 18.5995 0.213763 18.9746 0.587891L25.4121 7.02539C25.7862 7.40054 25.9977 7.90769 26 8.4375V17.5625C25.9977 18.0923 25.7862 18.5995 25.4121 18.9746L18.9746 25.4121C18.5995 25.7862 18.0923 25.9977 17.5625 26H8.4375C7.90769 25.9977 7.40054 25.7862 7.02539 25.4121L0.587891 18.9746C0.213763 18.5995 0.00226949 18.0923 0 17.5625V8.4375C0.00226949 7.90769 0.213763 7.40054 0.587891 7.02539L7.02539 0.587891C7.40054 0.213763 7.90769 0.00226949 8.4375 0H17.5625Z';

const SEVERITY_ICON_PATHS: Record<string, string> = {
  'Alta': 'M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM120,104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,88a12,12,0,1,1,12-12A12,12,0,0,1,128,192Z',
  'Baja': 'M224,48H32A16,16,0,0,0,16,64V176a16,16,0,0,0,16,16H80v24a8,8,0,0,0,16,0V192h64v24a8,8,0,0,0,16,0V192h48a16,16,0,0,0,16-16V64A16,16,0,0,0,224,48ZM32,176V64H224V176Z',
};

const createVehicleIcon = (unit: Unidad, isSelected: boolean, showLabel: boolean = true): L.DivIcon => {
  const baseColor = isSelected ? '#3fd000' : getMarkerColor(unit.lastReportMinutes);
  const borderColor = isSelected ? '#042d7a' : '#1867ff';
  const size = 36;
  const shadow = isSelected
    ? '0 3px 10px rgba(0,0,0,0.35)'
    : '0 3px 10px rgba(0,0,0,0.25)';

  const isMoving = unit.estado === 'En ruta' || unit.estado === 'Activo';
  const isStopped = unit.estado === 'Detenido';

  let iconSvg: string;
  const rotation = isSelected ? -90 : unit.heading;

  if (isMoving) {
    iconSvg = `<svg width="16" height="16" viewBox="0 0 256 256" fill="white" xmlns="http://www.w3.org/2000/svg">
      <path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z" fill="white"/>
    </svg>`;
  } else if (isStopped) {
    iconSvg = `<svg width="14" height="14" viewBox="0 0 256 256" fill="white" xmlns="http://www.w3.org/2000/svg">
      <rect x="88" y="64" width="32" height="128" rx="4" fill="white"/>
      <rect x="136" y="64" width="32" height="128" rx="4" fill="white"/>
    </svg>`;
  } else {
    iconSvg = `<svg width="14" height="14" viewBox="0 0 256 256" fill="white" xmlns="http://www.w3.org/2000/svg">
      <rect x="64" y="64" width="128" height="128" rx="8" fill="white"/>
    </svg>`;
  }

  const labelHtml = isSelected
    ? `<div style="
        position:absolute;top:${size + 4}px;left:50%;transform:translateX(-50%);
        background:#030852;color:#fff;
        width:80px;height:32px;
        display:flex;align-items:center;justify-content:center;
        font-size:12px;font-weight:600;white-space:nowrap;letter-spacing:0.8px;
        border-radius:8px;
        box-shadow:0px 1px 2px rgba(0,0,0,0.23);
        font-family:'Source Sans 3',sans-serif;
      ">${unit.nombre}</div>`
    : `<div style="
        position:absolute;top:${size + 4}px;left:50%;transform:translateX(-50%);
        background:${borderColor};color:#fff;
        min-width:72px;max-width:120px;height:31px;
        display:flex;align-items:center;justify-content:center;
        font-size:11px;font-weight:600;white-space:nowrap;
        padding:8px 12px;border-radius:8px;
        box-shadow:0px 1px 2px rgba(0,0,0,0.23);
        font-family:'Source Sans 3',sans-serif;
        overflow:hidden;text-overflow:ellipsis;
      ">${unit.nombre}</div>`;

  return L.divIcon({
    className: 'vehicle-marker',
    html: `<div style="
      width:${size}px;height:${size}px;border-radius:50%;
      background:${baseColor};border:3px solid ${borderColor};
      display:flex;align-items:center;justify-content:center;
      box-shadow:${shadow};
      transform:rotate(${isMoving ? rotation : 0}deg);
      transition:transform 0.3s;
      cursor:pointer;
    ">${iconSvg}</div>${showLabel ? labelHtml : ''}`,
    iconSize: [size, size + (showLabel ? 40 : 0)],
    iconAnchor: [size / 2, size / 2],
  });
};

const createEventIcon = (event: Evento, isSelected: boolean, showLabel: boolean = false): L.DivIcon => {
  const sev = getSeveridadColor(event.severidad);
  const fillColor = isSelected ? sev.text : sev.bg;
  const iconColor = isSelected ? '#ffffff' : sev.text;
  const octagonSize = 32;
  const strokeWidth = 2;
  const padding = strokeWidth * 2;
  const svgSize = octagonSize + padding;
  const scale = octagonSize / 26;

  const iconPath = SEVERITY_ICON_PATHS[event.severidad] || SEVERITY_ICON_PATHS['Alta'];
  const iconInnerSize = octagonSize * 0.5;

  const scaleFactor = isSelected ? 1.15 : 1;
  const shadow = isSelected ? '0.45' : '0.25';

  const pillBg = isSelected ? sev.text : sev.bg;
  const pillText = isSelected ? '#ffffff' : sev.text;

  const pillHtml = showLabel ? `
    <div class="octagonal-event-status-label" style="
      display:flex;align-items:center;
      background:${pillBg};color:${pillText};
      border:1px solid ${sev.text};
      padding:4px 12px;border-radius:20px;
      font-family:'Source Sans 3',sans-serif;font-size:11px;font-weight:600;line-height:1.2;
      box-shadow:0 2px 6px rgba(0,0,0,0.25);
      margin-top:4px;white-space:nowrap;
    ">${event.evento}</div>` : '';

  const totalHeight = showLabel ? svgSize + 4 + 24 : svgSize;

  return L.divIcon({
    className: 'event-marker octagonal-event-marker',
    html: `<div style="
      display:flex;flex-direction:column;align-items:center;
      filter:drop-shadow(0 6px 18px rgba(0,0,0,${shadow}));
      cursor:pointer;
      transform:scale(${scaleFactor});
      transition:transform 0.2s, filter 0.2s;
    ">
      <div style="width:${svgSize}px;height:${svgSize}px;position:relative;display:flex;align-items:center;justify-content:center;">
        <svg width="${svgSize}" height="${svgSize}" viewBox="0 0 ${svgSize} ${svgSize}">
          <path d="${OCTAGON_PATH}" fill="${fillColor}" stroke="${sev.text}" stroke-width="${strokeWidth}"
            transform="translate(${padding / 2},${padding / 2}) scale(${scale})"/>
        </svg>
        <svg width="${iconInnerSize}" height="${iconInnerSize}" viewBox="0 0 256 256" fill="${iconColor}" style="position:absolute;">
          <path d="${iconPath}"/>
        </svg>
      </div>
      ${pillHtml}
    </div>`,
    iconSize: [svgSize, totalHeight],
    iconAnchor: [svgSize / 2, svgSize / 2],
  });
};

const MonitoringPage: React.FC = () => {
  const {
    selectedUnidadId, setSelectedUnidadId,
    sidebarCollapsed,
    showVehicles, showEvents, showZones,
    showUnitLabels, showZoneLabels, showEventLabels,
    heatmapVariant, setHeatmapVariant,
  } = useMonitoringStore();

  const [consoleModalOpen, setConsoleModalOpen] = useState(false);
  const [consoleUnitName, setConsoleUnitName] = useState('');

  const unidades = useMemo(() => generateUnidades(), []);
  const eventos = useMemo(() => generateEventos(), []);
  const [zonas, setZonas] = useState<Zona[]>(() => generateZonas());
  const [historial, setHistorial] = useState<HistorialEntry[]>(() => generateHistorial());

  const handleToggleHistorial = useCallback((idx: number) => {
    setHistorial(prev => prev.map((h, i) => i === idx ? { ...h, visible: !h.visible } : h));
  }, []);

  const handleToggleAllHistorial = useCallback((visible: boolean) => {
    setHistorial(prev => prev.map(h => ({ ...h, visible })));
  }, []);

  const handleToggleZona = useCallback((id: string) => {
    setZonas(prev => prev.map(z => z.id === id ? { ...z, visible: !z.visible } : z));
  }, []);

  const sidebarWidth = sidebarCollapsed ? 0 : 450;

  return (
    <Layout style={{ height: '100%', overflow: 'hidden', background: '#f5f5f5' }}>
      <div style={{ display: 'flex', height: '100%' }}>
        <CollapsibleMenu />

        <div style={{
          width: sidebarWidth,
          flexShrink: 0,
          background: '#fff',
          borderRight: '1px solid #f0f0f0',
          overflow: 'hidden',
          transition: 'width 0.2s',
        }}>
          {!sidebarCollapsed && (
            <MonitoringSidebar
              unidades={unidades}
              eventos={eventos}
              zonas={zonas}
              historial={historial}
              onToggleHistorial={handleToggleHistorial}
              onToggleAllHistorial={handleToggleAllHistorial}
              onToggleZona={handleToggleZona}
            />
          )}
        </div>

        <div style={{ flex: 1, position: 'relative' }}>
          <MapContainer
            center={[20.6597, -103.3496]}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
              subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
            />

            {showVehicles && unidades.map(unit => {
              const isSelected = selectedUnidadId === unit.id;
              const badge = getEstadoBadge(unit.estado);
              return (
                <Marker
                  key={unit.id}
                  position={unit.position}
                  icon={createVehicleIcon(unit, isSelected, showUnitLabels)}
                  zIndexOffset={isSelected ? 2000 : 1000}
                  eventHandlers={{
                    click: () => setSelectedUnidadId(unit.id),
                  }}
                >
                  <Popup className="unidad-popup">
                    <div style={{ width: 247, padding: 0, fontFamily: "'Source Sans 3', sans-serif" }}>
                      <div style={{ marginBottom: 6 }}>
                        <div style={{ fontSize: 20, fontWeight: 700, color: '#2563eb', cursor: 'pointer', marginBottom: 2 }}
                          onMouseEnter={e => { (e.target as HTMLElement).style.color = '#1d4ed8'; }}
                          onMouseLeave={e => { (e.target as HTMLElement).style.color = '#2563eb'; }}
                          data-testid={`popup-unit-name-${unit.id}`}
                        >
                          {unit.nombre}
                        </div>
                        <div style={{ fontSize: 12, color: '#9ca3af' }}>
                          {new Date().toLocaleDateString('es-MX')} {new Date().toLocaleTimeString('es-MX', { hour12: true })}
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#111827' }}>
                          <svg width="16" height="16" viewBox="0 0 256 256" fill="#111827"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM172,128a44,44,0,1,1-44-44A44.05,44.05,0,0,1,172,128Z"/></svg>
                          {unit.speed} km/h
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#111827' }}>
                          <svg width="16" height="16" viewBox="0 0 256 256" fill={unit.ignition ? '#22c55e' : '#ef4444'}><path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34Z"/></svg>
                          {unit.ignition ? 'Encendido' : 'Apagado'}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#111827' }}>
                          <svg width="16" height="16" viewBox="0 0 256 256" fill="#111827"><path d="M208,80H176V56a24,24,0,0,0-24-24H104A24,24,0,0,0,80,56V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80Z"/></svg>
                          {unit.battery}%
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#111827' }}>
                          <svg width="16" height="16" viewBox="0 0 256 256" fill="#111827"><path d="M212,56H180V40a8,8,0,0,0-16,0V56H92V40a8,8,0,0,0-16,0V56H44A12,12,0,0,0,32,68V84a4,4,0,0,0,4,4H36c1.43,21.37,12.63,64,92,100,79.37-36,90.57-78.63,92-100h0a4,4,0,0,0,4-4V68A12,12,0,0,0,212,56Z"/></svg>
                          {unit.temperature}°C
                        </div>
                      </div>
                      <div style={{
                        display: 'flex', justifyContent: 'center',
                        padding: '8px 24px', borderRadius: 24,
                        fontSize: 15, fontWeight: 600,
                        background: badge.bg, color: badge.color,
                        border: `1px solid ${badge.color}`,
                        marginBottom: 8,
                      }}>
                        {unit.estado}
                      </div>
                      <div style={{
                        width: '100%', padding: 10, borderRadius: 8,
                        background: '#e0f2fe', color: '#0284c7',
                        fontSize: 15, fontWeight: 600,
                        textAlign: 'center', cursor: 'pointer',
                      }}
                        data-testid={`popup-gps-${unit.id}`}
                      >
                        Ver en GPS
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {showEvents && eventos.filter(e => e.position[0] !== 0).map(event => {
              const sev = getSeveridadColor(event.severidad);
              return (
                <Marker
                  key={event.id}
                  position={event.position}
                  icon={createEventIcon(event, false, showEventLabels)}
                  zIndexOffset={400}
                >
                  <Popup className="event-popup">
                    <div style={{ width: 304, padding: 0, fontFamily: "'Source Sans 3', sans-serif", display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#1867ff', marginBottom: 2 }}>{event.id.toUpperCase()}</div>
                        <div style={{ fontSize: 14, fontWeight: 400, color: '#1867ff', cursor: 'pointer' }}
                          onMouseEnter={e => { (e.target as HTMLElement).style.color = '#0047cc'; }}
                          onMouseLeave={e => { (e.target as HTMLElement).style.color = '#1867ff'; }}
                        >
                          {event.evento}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <svg width="18" height="18" viewBox="0 0 256 256" fill="#1867ff"><path d="M240,104H229.2L201.42,41.5A16,16,0,0,0,186.8,32H69.2a16,16,0,0,0-14.62,9.5L26.8,104H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16V184h96v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V120h8a8,8,0,0,0,0-16Z"/></svg>
                        <span style={{ fontSize: 14, fontWeight: 600, color: '#1867ff', cursor: 'pointer' }}
                          onMouseEnter={e => { (e.target as HTMLElement).style.color = '#0047cc'; }}
                          onMouseLeave={e => { (e.target as HTMLElement).style.color = '#1867ff'; }}
                        >
                          {event.responsable}
                        </span>
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 500, color: '#111827' }}>
                        {new Date(event.fechaCreacion).toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' })} {new Date(event.fechaCreacion).toLocaleTimeString('es-MX', { hour12: true })}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#6b7280' }}>
                        <svg width="14" height="14" viewBox="0 0 256 256" fill="#6b7280"><path d="M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.07,14.59,61.66,42.19,88.45a254.21,254.21,0,0,0,41.19,31.36,8,8,0,0,0,9.24,0,254.21,254.21,0,0,0,41.19-31.36C201.41,165.66,216,135.07,216,104A88.1,88.1,0,0,0,128,16Z"/></svg>
                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          Guadalajara, Jalisco
                        </span>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {showZones && zonas.filter(z => z.visible).map(zona => (
              <React.Fragment key={zona.id}>
                <Circle
                  center={zona.center}
                  radius={zona.radius}
                  pathOptions={{
                    color: zona.color,
                    fillColor: zona.color,
                    fillOpacity: 0.25,
                    weight: 2,
                  }}
                  pane="overlayPane"
                >
                  {showZoneLabels && (
                    <LTooltip permanent direction="center" className="zone-label-tooltip">
                      <div className="zone-label-content">
                        <div className="zone-label-icon" style={{ background: zona.color }}>
                          <svg width="12" height="12" viewBox="0 0 16 16" fill="white">
                            <path d="M8 1C5.243 1 3 3.243 3 6c0 3.5 5 9 5 9s5-5.5 5-9c0-2.757-2.243-5-5-5zm0 7a2 2 0 110-4 2 2 0 010 4z"/>
                          </svg>
                        </div>
                        <span>{zona.nombre}</span>
                      </div>
                    </LTooltip>
                  )}
                </Circle>
              </React.Fragment>
            ))}
          </MapContainer>

          <MapToolbar />
        </div>
      </div>

      <DeviceConsoleModal
        open={consoleModalOpen}
        onClose={() => setConsoleModalOpen(false)}
        unitName={consoleUnitName}
      />

      {consoleModalOpen && <div
        data-testid="dev-heatmap-toggle"
        style={{
          position: 'fixed',
          bottom: 16,
          left: 16,
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: '#1f1f1f',
          borderRadius: 8,
          padding: '6px 10px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
          fontFamily: "'Source Sans 3', sans-serif",
        }}
      >
        <span style={{ fontSize: 11, color: '#a0a0a0', fontWeight: 500, letterSpacing: 0.5, textTransform: 'uppercase' }}>Heatmap</span>
        <div style={{ display: 'flex', background: '#333', borderRadius: 4, padding: 2 }}>
          {(['A', 'B'] as const).map(v => (
            <button
              key={v}
              onClick={() => setHeatmapVariant(v)}
              style={{
                padding: '2px 12px',
                fontSize: 12,
                fontWeight: heatmapVariant === v ? 600 : 400,
                color: heatmapVariant === v ? '#1f1f1f' : '#888',
                background: heatmapVariant === v ? '#fff' : 'transparent',
                border: 'none',
                borderRadius: 3,
                cursor: 'pointer',
                fontFamily: "'Source Sans 3', sans-serif",
                transition: 'all 0.15s',
              }}
            >
              {v}
            </button>
          ))}
        </div>
      </div>}
    </Layout>
  );
};

export default MonitoringPage;
