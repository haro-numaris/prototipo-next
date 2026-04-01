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

const createVehicleIcon = (unit: Unidad, isSelected: boolean): L.DivIcon => {
  const color = getMarkerColor(unit.lastReportMinutes);
  const borderColor = isSelected ? '#042d7a' : '#1867ff';
  const size = isSelected ? 38 : 30;

  const isMoving = unit.estado === 'En ruta' || unit.estado === 'Activo';
  const isStopped = unit.estado === 'Detenido';

  let iconSvg: string;
  if (isMoving) {
    iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2L19 21L12 17L5 21L12 2Z" stroke="white" stroke-width="1"/>
    </svg>`;
  } else if (isStopped) {
    iconSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="4" width="4" height="16" rx="1" fill="white"/>
      <rect x="14" y="4" width="4" height="16" rx="1" fill="white"/>
    </svg>`;
  } else {
    iconSvg = `<svg width="10" height="10" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="6" width="12" height="12" rx="2" fill="white"/>
    </svg>`;
  }

  return L.divIcon({
    className: 'vehicle-marker',
    html: `<div style="
      width:${size}px;height:${size}px;border-radius:50%;
      background:${color};border:3px solid ${borderColor};
      display:flex;align-items:center;justify-content:center;
      box-shadow:0 2px 8px rgba(0,0,0,0.25);
      transform:rotate(${isMoving ? unit.heading : 0}deg);
      transition:transform 0.3s;
    ">${iconSvg}</div>
    ${isSelected ? `<div style="
      position:absolute;top:${size + 4}px;left:50%;transform:translateX(-50%);
      background:#030852;color:#fff;padding:2px 8px;border-radius:4px;
      font-size:11px;font-weight:600;white-space:nowrap;letter-spacing:0.8px;
      box-shadow:0 2px 4px rgba(0,0,0,0.2);
    ">${unit.nombre}</div>` : ''}`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

const createEventIcon = (event: Evento, isSelected: boolean): L.DivIcon => {
  const sev = getSeveridadColor(event.severidad);
  const bg = isSelected ? sev.text : sev.bg;
  const iconColor = isSelected ? '#fff' : sev.text;
  const size = 28;

  let iconPath: string;
  if (event.severidad === 'Alta') {
    iconPath = `<path d="M12 2L2 20h20L12 2z" fill="${iconColor}" stroke="${iconColor}" stroke-width="0.5"/>`;
  } else {
    iconPath = `<circle cx="12" cy="12" r="9" fill="none" stroke="${iconColor}" stroke-width="2"/>
      <line x1="12" y1="8" x2="12" y2="13" stroke="${iconColor}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="12" cy="16" r="1" fill="${iconColor}"/>`;
  }

  return L.divIcon({
    className: 'event-marker',
    html: `<div style="
      width:${size}px;height:${size}px;
      background:${bg};border:2px solid ${sev.border};
      display:flex;align-items:center;justify-content:center;
      clip-path:polygon(30% 0%,70% 0%,100% 30%,100% 70%,70% 100%,30% 100%,0% 70%,0% 30%);
      box-shadow:0 2px 6px rgba(0,0,0,0.2);
    "><svg width="16" height="16" viewBox="0 0 24 24">${iconPath}</svg></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

const MonitoringPage: React.FC = () => {
  const {
    selectedUnidadId, setSelectedUnidadId,
    sidebarCollapsed,
    showVehicles, showEvents, showZones,
    showUnitLabels, showZoneLabels,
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
    <Layout style={{ height: '100%', overflow: 'hidden' }}>
      <div style={{ display: 'flex', height: '100%' }}>
        <CollapsibleMenu />

        <div style={{
          width: sidebarWidth,
          flexShrink: 0,
          background: '#fff',
          borderRight: '1px solid #e8e8e8',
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
            center={[20.659699, -103.349609]}
            zoom={12}
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {showVehicles && unidades.map(unit => (
              <Marker
                key={unit.id}
                position={unit.position}
                icon={createVehicleIcon(unit, selectedUnidadId === unit.id)}
                eventHandlers={{
                  click: () => setSelectedUnidadId(unit.id),
                }}
              >
                {showUnitLabels && selectedUnidadId !== unit.id && (
                  <LTooltip
                    permanent
                    direction="top"
                    offset={[0, -18]}
                    className="unit-label-tooltip"
                  >
                    <span style={{ fontSize: 11, fontWeight: 500 }}>{unit.nombre}</span>
                  </LTooltip>
                )}
                <Popup className="unidad-popup">
                  <div style={{ minWidth: 180 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{unit.nombre}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#6b7280' }}>
                      <span>Velocidad: {unit.speed} km/h</span>
                      <span>Batería: {unit.battery}%</span>
                      <span>Ignición: {unit.ignition ? 'Encendido' : 'Apagado'}</span>
                      <span>Estado: {unit.estado}</span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

            {showEvents && eventos.filter(e => e.position[0] !== 0).map(event => (
              <Marker
                key={event.id}
                position={event.position}
                icon={createEventIcon(event, false)}
              >
                <Popup className="event-popup">
                  <div style={{ minWidth: 220 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{event.evento}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>
                      {event.responsable}
                    </div>
                    <div style={{ fontSize: 11, color: '#9ca3af' }}>
                      {new Date(event.fechaCreacion).toLocaleString('es-MX')}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

            {showZones && zonas.filter(z => z.visible).map(zona => (
              <React.Fragment key={zona.id}>
                <Circle
                  center={zona.center}
                  radius={zona.radius}
                  pathOptions={{
                    color: zona.color,
                    fillColor: zona.color,
                    fillOpacity: 0.15,
                    weight: 2,
                  }}
                >
                  {showZoneLabels && (
                    <LTooltip permanent direction="center" className="zone-label-tooltip">
                      <div className="zone-label-content">
                        <div className="zone-label-icon" style={{ background: zona.color }} />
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
    </Layout>
  );
};

export default MonitoringPage;
