import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Layout, Input, Button, Tooltip, Dropdown, Typography, Badge } from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  PlusOutlined,
  SortAscendingOutlined,
  EnvironmentOutlined,
  EyeOutlined,
  ShareAltOutlined,
  DesktopOutlined,
  SendOutlined,
  HistoryOutlined,
  MoreOutlined,
  AimOutlined,
  CarOutlined,
  SettingOutlined,
  MenuOutlined,
} from '@ant-design/icons';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import DeviceConsoleModal from './DeviceConsoleModal';

const { Text } = Typography;

type ConnectionStatus = 'online' | 'offline_24h' | 'no_connection';

interface MonitoringUnit {
  id: string;
  name: string;
  lastPosition: string;
  lastPositionRelative: string;
  connectionStatus: ConnectionStatus;
  lat: number;
  lng: number;
  speed: number;
  ignition: boolean;
  moving: boolean;
  clusterCount?: number;
}

const generateMockUnits = (): MonitoringUnit[] => {
  const now = new Date();
  const units: MonitoringUnit[] = [
    { id: 'prueba', name: 'Numaris prueba', lastPosition: 'Sin reportar', lastPositionRelative: '', connectionStatus: 'no_connection', lat: 0, lng: 0, speed: 0, ignition: false, moving: false },
    { id: '10', name: 'Unidad 10', lastPosition: '09:48 am', lastPositionRelative: 'Hace 4 min', connectionStatus: 'online', lat: 24.0226, lng: -104.6532, speed: 0, ignition: true, moving: false },
    { id: '100', name: 'Unidad 100', lastPosition: '09:51 am', lastPositionRelative: 'Hace 1 min', connectionStatus: 'online', lat: 19.4326, lng: -99.1332, speed: 45, ignition: true, moving: true },
    { id: '101', name: 'Unidad 101', lastPosition: '09:50 am', lastPositionRelative: 'Hace 1 min', connectionStatus: 'online', lat: 20.6597, lng: -103.3496, speed: 0, ignition: true, moving: false },
    { id: '102', name: 'Unidad 102', lastPosition: '09:50 am', lastPositionRelative: 'Hace 2 min', connectionStatus: 'online', lat: 25.6866, lng: -100.3161, speed: 62, ignition: true, moving: true },
    { id: '103', name: 'Unidad 103', lastPosition: '09:51 am', lastPositionRelative: 'Ahora', connectionStatus: 'online', lat: 21.1619, lng: -86.8515, speed: 0, ignition: false, moving: false },
    { id: '104', name: 'Unidad 104', lastPosition: '09:43 am', lastPositionRelative: 'Hace 9 min', connectionStatus: 'online', lat: 22.1565, lng: -100.9855, speed: 30, ignition: true, moving: true },
    { id: '105', name: 'Unidad 105', lastPosition: '09:51 am', lastPositionRelative: 'Hace 1 min', connectionStatus: 'online', lat: 20.5881, lng: -100.3899, speed: 0, ignition: true, moving: false },
    { id: '106', name: 'Unidad 106', lastPosition: '09:47 am', lastPositionRelative: 'Hace 5 min', connectionStatus: 'online', lat: 19.1738, lng: -96.1342, speed: 55, ignition: true, moving: true },
    { id: '107', name: 'Unidad 107', lastPosition: '09:48 am', lastPositionRelative: 'Hace 4 min', connectionStatus: 'online', lat: 17.0732, lng: -96.7266, speed: 0, ignition: true, moving: false },
    { id: '108', name: 'Unidad 108', lastPosition: '09:39 am', lastPositionRelative: 'Hace 13 min', connectionStatus: 'online', lat: 18.8501, lng: -99.2036, speed: 0, ignition: false, moving: false },
    { id: '109', name: 'Unidad 109', lastPosition: '09:46 am', lastPositionRelative: 'Hace 6 min', connectionStatus: 'online', lat: 16.7531, lng: -93.1152, speed: 40, ignition: true, moving: true },
    { id: '11', name: 'Unidad 11', lastPosition: '30 Mar', lastPositionRelative: 'Hace 2 días', connectionStatus: 'offline_24h', lat: 23.6345, lng: -102.5528, speed: 0, ignition: false, moving: false },
    { id: '110', name: 'Unidad 110', lastPosition: '09:51 am', lastPositionRelative: 'Hace 1 min', connectionStatus: 'online', lat: 29.0729, lng: -110.9559, speed: 78, ignition: true, moving: true },
    { id: '111', name: 'Unidad 111', lastPosition: '09:51 am', lastPositionRelative: 'Ahora', connectionStatus: 'online', lat: 31.3280, lng: -109.5400, speed: 0, ignition: true, moving: false },
    { id: '112', name: 'Unidad 112', lastPosition: '09:46 am', lastPositionRelative: 'Hace 6 min', connectionStatus: 'online', lat: 20.9674, lng: -89.5926, speed: 35, ignition: true, moving: true },
    { id: '113', name: 'Unidad 113', lastPosition: '09:50 am', lastPositionRelative: 'Hace 2 min', connectionStatus: 'online', lat: 21.8818, lng: -102.2916, speed: 0, ignition: true, moving: false },
    { id: '114', name: 'Unidad 114', lastPosition: '09:50 am', lastPositionRelative: 'Hace 2 min', connectionStatus: 'online', lat: 19.8439, lng: -90.5351, speed: 50, ignition: true, moving: true },
    { id: '115', name: 'Unidad 115', lastPosition: '09:51 am', lastPositionRelative: 'Hace 1 min', connectionStatus: 'online', lat: 28.6353, lng: -106.0889, speed: 0, ignition: true, moving: false },
    { id: '12', name: 'Unidad 12', lastPosition: '09:50 am', lastPositionRelative: 'Hace 2 min', connectionStatus: 'online', lat: 24.8049, lng: -107.3940, speed: 88, ignition: true, moving: true },
    { id: '25', name: 'Unidad 25', lastPosition: '09:49 am', lastPositionRelative: 'Hace 3 min', connectionStatus: 'online', lat: 25.4232, lng: -100.9953, speed: 0, ignition: false, moving: false },
    { id: '52', name: 'Unidad 52', lastPosition: '09:48 am', lastPositionRelative: 'Hace 4 min', connectionStatus: 'online', lat: 23.2329, lng: -99.5000, speed: 42, ignition: true, moving: true },
    { id: '65', name: 'Unidad 65', lastPosition: '09:47 am', lastPositionRelative: 'Hace 5 min', connectionStatus: 'online', lat: 17.9893, lng: -92.9290, speed: 0, ignition: true, moving: false },
    { id: '120', name: 'Unidad 120', lastPosition: '09:50 am', lastPositionRelative: 'Hace 2 min', connectionStatus: 'online', lat: 21.5010, lng: -104.8946, speed: 35, ignition: true, moving: true },
    { id: '124', name: 'Unidad 124', lastPosition: '09:49 am', lastPositionRelative: 'Hace 3 min', connectionStatus: 'online', lat: 24.0277, lng: -104.6532, speed: 0, ignition: true, moving: false },
    { id: '194', name: 'Unidad 194', lastPosition: '09:48 am', lastPositionRelative: 'Hace 4 min', connectionStatus: 'online', lat: 20.5223, lng: -87.3688, speed: 55, ignition: true, moving: true },
    { id: '225', name: 'Unidad 225', lastPosition: '09:50 am', lastPositionRelative: 'Hace 2 min', connectionStatus: 'online', lat: 22.7709, lng: -105.4400, speed: 0, ignition: false, moving: false },
    { id: '307', name: 'Unidad 307', lastPosition: '09:51 am', lastPositionRelative: 'Ahora', connectionStatus: 'online', lat: 24.4200, lng: -102.8800, speed: 70, ignition: true, moving: true },
    { id: '320', name: 'Unidad 320', lastPosition: '09:49 am', lastPositionRelative: 'Hace 3 min', connectionStatus: 'online', lat: 18.5100, lng: -96.4200, speed: 0, ignition: true, moving: false },
    { id: '329', name: 'Unidad 329', lastPosition: '09:48 am', lastPositionRelative: 'Hace 4 min', connectionStatus: 'online', lat: 29.5100, lng: -98.5100, speed: 90, ignition: true, moving: true },
  ];
  return units;
};

const createMarkerIcon = (unit: MonitoringUnit): L.DivIcon => {
  const isMoving = unit.moving;
  const isOnline = unit.connectionStatus === 'online';
  const isOffline24 = unit.connectionStatus === 'offline_24h';
  const noConnection = unit.connectionStatus === 'no_connection';

  let bgColor = '#1867FF';
  let borderColor = '#1867FF';
  if (isOffline24) { bgColor = '#faad14'; borderColor = '#faad14'; }
  if (noConnection) { bgColor = '#ff4d4f'; borderColor = '#ff4d4f'; }
  if (!unit.ignition && isOnline) { bgColor = '#52c41a'; borderColor = '#52c41a'; }

  if (unit.clusterCount) {
    return L.divIcon({
      className: 'custom-marker-cluster',
      html: `<div style="
        width:36px;height:36px;border-radius:50%;
        background:${bgColor};border:3px solid #fff;
        display:flex;align-items:center;justify-content:center;
        color:#fff;font-weight:700;font-size:13px;
        box-shadow:0 2px 8px rgba(0,0,0,0.25);
      ">${unit.clusterCount}</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });
  }

  if (isMoving) {
    return L.divIcon({
      className: 'custom-marker-moving',
      html: `<div style="
        position:relative;width:32px;height:32px;
      ">
        <div style="
          width:28px;height:28px;border-radius:50%;
          background:${bgColor};border:3px solid #fff;
          display:flex;align-items:center;justify-content:center;
          color:#fff;font-size:11px;font-weight:600;
          box-shadow:0 2px 6px rgba(0,0,0,0.3);
          position:relative;z-index:2;
        ">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L19 21l-7-4-7 4 7-19z"/>
          </svg>
        </div>
      </div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
  }

  return L.divIcon({
    className: 'custom-marker-stopped',
    html: `<div style="
      width:12px;height:12px;border-radius:50%;
      background:${bgColor};border:2px solid #fff;
      box-shadow:0 1px 4px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });
};

const StatusDot: React.FC<{ status: ConnectionStatus }> = ({ status }) => {
  const colors: Record<ConnectionStatus, string> = {
    online: '#1867FF',
    offline_24h: '#faad14',
    no_connection: '#ff4d4f',
  };
  return (
    <span style={{
      display: 'inline-block',
      width: 8,
      height: 8,
      borderRadius: '50%',
      background: colors[status],
      marginRight: 4,
      flexShrink: 0,
    }} />
  );
};

const MonitoringPage: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<MonitoringUnit | null>(null);
  const [consoleModalOpen, setConsoleModalOpen] = useState(false);
  const [consoleUnit, setConsoleUnit] = useState<MonitoringUnit | null>(null);

  const units = useMemo(() => generateMockUnits(), []);

  const filteredUnits = useMemo(() => {
    if (!searchText) return units;
    return units.filter(u => u.name.toLowerCase().includes(searchText.toLowerCase()));
  }, [units, searchText]);

  const stats = useMemo(() => {
    const online = units.filter(u => u.connectionStatus === 'online').length;
    const offline24 = units.filter(u => u.connectionStatus === 'offline_24h').length;
    const noConn = units.filter(u => u.connectionStatus === 'no_connection').length;
    return { online, offline24, noConn, total: units.length };
  }, [units]);

  const getContextMenuItems = (unit: MonitoringUnit) => [
    {
      key: 'route',
      label: 'Ver recorrido de hoy',
      icon: <EnvironmentOutlined />,
    },
    {
      key: 'share',
      label: 'Compartir ubicación',
      icon: <ShareAltOutlined />,
    },
    {
      key: 'console',
      label: (
        <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          Consola del dispositivo
          <span style={{ fontSize: 11, color: '#8c8c8c', marginLeft: 16 }}>↗</span>
        </span>
      ),
      icon: <DesktopOutlined />,
      onClick: () => {
        setConsoleUnit(unit);
        setConsoleModalOpen(true);
      },
    },
    {
      key: 'command',
      label: 'Enviar comando',
      icon: <SendOutlined />,
    },
    {
      key: 'activity',
      label: 'Actividad del dispositivo',
      icon: <HistoryOutlined />,
    },
  ];

  const sidebarWidth = sidebarCollapsed ? 0 : 320;

  return (
    <Layout style={{ height: '100vh', overflow: 'hidden' }}>
      <Layout style={{ marginTop: 64, height: 'calc(100vh - 64px)', position: 'relative' }}>
        <div style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: sidebarWidth,
          background: '#fff',
          zIndex: 10,
          borderRight: '1px solid #e8e8e8',
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 0.2s',
          overflow: 'hidden',
        }}>
          <div style={{ padding: '12px 16px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f0f0f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Button
                type="text"
                size="small"
                icon={<MenuOutlined />}
                onClick={() => setSidebarCollapsed(true)}
                data-testid="button-collapse-sidebar"
              />
              <span style={{ fontSize: 16, fontWeight: 600 }}>Unidades</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Tooltip title="Buscar">
                <Button type="text" size="small" icon={<SearchOutlined style={{ fontSize: 16 }} />} data-testid="button-search-units" />
              </Tooltip>
              <Tooltip title="Filtrar">
                <Button type="text" size="small" icon={<FilterOutlined style={{ fontSize: 16 }} />} data-testid="button-filter-units" />
              </Tooltip>
              <Button type="primary" size="small" icon={<PlusOutlined />} data-testid="button-add-unit" />
            </div>
          </div>

          <div style={{ padding: '6px 8px', borderBottom: '1px solid #f0f0f0' }}>
            <Input
              placeholder="Buscar unidad..."
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
              size="small"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              allowClear
              data-testid="input-search-units"
              style={{ borderRadius: 6 }}
            />
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            padding: '6px 16px',
            borderBottom: '1px solid #f0f0f0',
            fontSize: 12,
            color: '#667085',
            fontWeight: 500,
            gap: 4,
          }}>
            <div style={{ width: 28 }} />
            <div style={{ flex: 1 }}>
              Unidad <SortAscendingOutlined style={{ fontSize: 10, marginLeft: 4 }} />
            </div>
            <div style={{ width: 130, textAlign: 'left' }}>
              Última posición <SortAscendingOutlined style={{ fontSize: 10, marginLeft: 4 }} />
            </div>
            <div style={{ width: 60, textAlign: 'center' }}>Estado</div>
            <div style={{ width: 20 }} />
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {filteredUnits.map(unit => (
              <Dropdown
                key={unit.id}
                menu={{ items: getContextMenuItems(unit) }}
                trigger={['contextMenu']}
              >
                <div
                  data-testid={`unit-row-${unit.id}`}
                  onClick={() => setSelectedUnit(unit)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 16px',
                    borderBottom: '1px solid #f5f5f5',
                    cursor: 'pointer',
                    background: selectedUnit?.id === unit.id ? '#F0F5FF' : '#fff',
                    transition: 'background 0.15s',
                    fontSize: 13,
                    gap: 4,
                  }}
                  onMouseEnter={e => {
                    if (selectedUnit?.id !== unit.id) {
                      (e.currentTarget as HTMLDivElement).style.background = '#fafafa';
                    }
                  }}
                  onMouseLeave={e => {
                    if (selectedUnit?.id !== unit.id) {
                      (e.currentTarget as HTMLDivElement).style.background = '#fff';
                    }
                  }}
                >
                  <div style={{ width: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <StatusDot status={unit.connectionStatus} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <a
                      style={{
                        color: '#1867FF',
                        fontWeight: 500,
                        fontSize: 13,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: 'block',
                      }}
                      data-testid={`link-unit-${unit.id}`}
                    >
                      {unit.name}
                    </a>
                  </div>
                  <div style={{ width: 130, fontSize: 12, color: '#667085', whiteSpace: 'nowrap' }}>
                    {unit.lastPosition !== 'Sin reportar' ? (
                      <>
                        {unit.lastPosition}
                        {unit.lastPositionRelative && (
                          <span style={{ color: '#98A2B3' }}> / {unit.lastPositionRelative}</span>
                        )}
                      </>
                    ) : (
                      <span style={{ color: '#98A2B3' }}>Sin reportar</span>
                    )}
                  </div>
                  <div style={{ width: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
                    <Tooltip title="Ubicación">
                      <EnvironmentOutlined style={{ fontSize: 13, color: unit.connectionStatus === 'online' ? '#1867FF' : '#d9d9d9' }} />
                    </Tooltip>
                    <Tooltip title={unit.ignition ? 'Encendido' : 'Apagado'}>
                      <span style={{ fontSize: 13, color: unit.ignition ? '#52c41a' : '#d9d9d9' }}>⚡</span>
                    </Tooltip>
                    <Tooltip title={unit.moving ? 'En movimiento' : 'Detenido'}>
                      <CarOutlined style={{ fontSize: 13, color: unit.moving ? '#1867FF' : '#d9d9d9' }} />
                    </Tooltip>
                  </div>
                  <div style={{ width: 20 }}>
                    <Dropdown menu={{ items: getContextMenuItems(unit) }} trigger={['click']}>
                      <Button
                        type="text"
                        size="small"
                        icon={<MoreOutlined style={{ fontSize: 14 }} />}
                        style={{ padding: 0, width: 20, height: 20 }}
                        data-testid={`button-menu-${unit.id}`}
                      />
                    </Dropdown>
                  </div>
                </div>
              </Dropdown>
            ))}
          </div>

          <div style={{
            borderTop: '1px solid #e8e8e8',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: 12,
            color: '#667085',
            background: '#fafafa',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <DesktopOutlined style={{ fontSize: 14 }} />
              <span style={{ fontWeight: 600 }}>Conexión</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#52c41a', display: 'inline-block' }} />
              Últimas 24 hrs: <strong>{stats.online}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#faad14', display: 'inline-block' }} />
              24+ hrs: <strong>{stats.offline24}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ff4d4f', display: 'inline-block' }} />
              Sin conexión: <strong>{stats.noConn}</strong>
            </div>
            <div style={{ marginLeft: 'auto', fontWeight: 500 }}>
              Total: <strong>{stats.total}</strong>
            </div>
          </div>
        </div>

        {sidebarCollapsed && (
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={() => setSidebarCollapsed(false)}
            style={{
              position: 'absolute',
              left: 8,
              top: 8,
              zIndex: 15,
              background: '#fff',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              borderRadius: 8,
            }}
            data-testid="button-expand-sidebar"
          />
        )}

        <div style={{
          position: 'absolute',
          left: sidebarWidth,
          top: 0,
          right: 0,
          bottom: 0,
          transition: 'left 0.2s',
        }}>
          <MapContainer
            center={[23.6345, -102.5528]}
            zoom={5}
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.google.com/maps">Google</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {units.filter(u => u.lat !== 0 && u.lng !== 0).map(unit => (
              <Marker
                key={unit.id}
                position={[unit.lat, unit.lng]}
                icon={createMarkerIcon(unit)}
              >
                <Popup>
                  <div style={{ minWidth: 160 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{unit.name}</div>
                    <div style={{ fontSize: 12, color: '#667085', marginBottom: 2 }}>
                      Última posición: {unit.lastPosition}
                    </div>
                    <div style={{ fontSize: 12, color: '#667085', marginBottom: 2 }}>
                      Velocidad: {unit.speed} km/h
                    </div>
                    <div style={{ fontSize: 12, color: '#667085' }}>
                      Estado: {unit.moving ? 'En movimiento' : 'Detenido'}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          <div style={{
            position: 'absolute',
            right: 12,
            bottom: 80,
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}>
            <Tooltip title="Mi ubicación" placement="left">
              <Button
                shape="circle"
                size="large"
                icon={<AimOutlined />}
                style={{ background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
                data-testid="button-my-location"
              />
            </Tooltip>
            <Tooltip title="Configuración del mapa" placement="left">
              <Button
                shape="circle"
                size="large"
                icon={<SettingOutlined />}
                style={{ background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
                data-testid="button-map-settings"
              />
            </Tooltip>
          </div>
        </div>
      </Layout>

      {consoleUnit && (
        <DeviceConsoleModal
          open={consoleModalOpen}
          onClose={() => { setConsoleModalOpen(false); setConsoleUnit(null); }}
          unitName={consoleUnit.name}
          unitLabel={consoleUnit.name}
        />
      )}
    </Layout>
  );
};

export default MonitoringPage;
