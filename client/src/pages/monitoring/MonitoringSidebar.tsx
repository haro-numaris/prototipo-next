import React, { useState, useMemo, CSSProperties } from 'react';
import { Input, Button, Tag, DatePicker, Empty, Popover, Switch, Select, Typography } from 'antd';
import { Search, Filter, Plus, ChevronLeft, ChevronRight, MapPin, CheckCircle, AlertCircle, Tag as TagIcon, Eye, EyeOff, MoreVertical, Route, ExternalLink, Monitor, Send, Terminal, Wifi } from 'lucide-react';
import { Link } from 'wouter';
import dayjs from 'dayjs';
import { useMonitoringStore } from '../../lib/monitoringStore';
import {
  Unidad, Evento, Zona, HistorialEntry,
  getEstadoBadge, getSeveridadColor, getStatusColor,
  formatLastReport,
} from './mockData';
import DeviceConsoleModal from './DeviceConsoleModal';

const { Text } = Typography;

const ROW_HEIGHT_PX = 60;
const SELECTED_ROW_BG = '#e4edff';
const SELECTED_ROW_BORDER = '#1f6bff';
const ACTION_BLUE = '#1867ff';
const SEARCH_BOX_WIDTH = 160;

const toolbarButtonStyle: CSSProperties = {
  width: 40,
  height: 40,
  borderRadius: 12,
  border: '1px solid #d7dde5',
  backgroundColor: '#fff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative' as const,
  cursor: 'pointer',
};

const badgeBaseStyle: CSSProperties = {
  position: 'absolute' as const,
  top: 6,
  right: 6,
  borderRadius: '999px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#36CFC9',
  color: '#fff',
  fontWeight: 600,
  width: 6,
  height: 6,
  fontSize: 0,
  padding: 0,
};

const OCTAGON_PATH = 'M17.5625 0C18.0923 0.00226949 18.5995 0.213763 18.9746 0.587891L25.4121 7.02539C25.7862 7.40054 25.9977 7.90769 26 8.4375V17.5625C25.9977 18.0923 25.7862 18.5995 25.4121 18.9746L18.9746 25.4121C18.5995 25.7862 18.0923 25.9977 17.5625 26H8.4375C7.90769 25.9977 7.40054 25.7862 7.02539 25.4121L0.587891 18.9746C0.213763 18.5995 0.00226949 18.0923 0 17.5625V8.4375C0.00226949 7.90769 0.213763 7.40054 0.587891 7.02539L7.02539 0.587891C7.40054 0.213763 7.90769 0.00226949 8.4375 0H17.5625Z';

const TableSettingsIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path
      d="M6.19441 4.36133L6.19441 3.33008L12.25 3.33008C12.3187 3.33008 12.25 3.27383 12.25 3.20508L12.25 2.39258C12.25 2.32383 12.3187 2.26758 12.25 2.26758L6.19441 2.26758L6.19441 1.23633C6.19441 1.16758 6.13816 1.11133 6.06941 1.11133L2.76385 1.11133C2.6951 1.11133 2.63885 1.16758 2.63885 1.23633L2.63885 2.26758L1.24996 2.26758C1.18121 2.26758 1.24996 2.32383 1.24996 2.39258L1.24996 3.20508C1.24996 3.27383 1.18121 3.33008 1.24996 3.33008L2.63885 3.33008L2.63885 4.36133C2.63885 4.43008 2.6951 4.48633 2.76385 4.48633L6.06941 4.48633C6.13816 4.48633 6.19441 4.43008 6.19441 4.36133ZM3.70135 3.42383L3.70135 2.17383L5.13191 2.17383L5.13191 3.42383L3.70135 3.42383ZM6.62496 13.4863L6.62496 12.4551L12.25 12.4551C12.3187 12.4551 12.25 12.3988 12.25 12.3301L12.25 11.5176C12.25 11.4488 12.3187 11.3926 12.25 11.3926L6.62496 11.3926L6.62496 10.3613C6.62496 10.2926 6.56871 10.2363 6.49996 10.2363L3.49996 10.2363C3.43121 10.2363 3.37496 10.2926 3.37496 10.3613L3.37496 11.3926L1.24996 11.3926C1.18121 11.3926 1.24996 11.4488 1.24996 11.5176L1.24996 12.3301C1.24996 12.3988 1.18121 12.4551 1.24996 12.4551L3.37496 12.4551L3.37496 13.4863C3.37496 13.5551 3.43121 13.6113 3.49996 13.6113L6.49996 13.6113C6.56871 13.6113 6.62496 13.5551 6.62496 13.4863ZM4.43746 12.5488L4.43746 11.2988L5.56246 11.2988L5.56246 12.5488L4.43746 12.5488ZM10.7708 8.92383L10.7708 7.89258L12.25 7.89258C12.3187 7.89258 12.25 7.83633 12.25 7.76758L12.25 6.95508C12.25 6.88633 12.3187 6.83008 12.25 6.83008L10.7708 6.83008L10.7708 5.79883C10.7708 5.73008 10.7145 5.67383 10.6458 5.67383L7.5208 5.67383C7.45205 5.67383 7.3958 5.73008 7.3958 5.79883L7.3958 6.83008L1.24996 6.83008C1.18121 6.83008 1.24996 6.88633 1.24996 6.95508L1.24996 7.76758C1.24996 7.83633 1.18121 7.89258 1.24996 7.89258L7.3958 7.89258L7.3958 8.92383C7.3958 8.99258 7.45205 9.04883 7.52079 9.04883L10.6458 9.04883C10.7145 9.04883 10.7708 8.99258 10.7708 8.92383Z"
      fill="currentColor"
      fillOpacity="0.9"
    />
  </svg>
);

const getVehicleIconColor = (estado: string) => {
  switch (estado) {
    case 'Activo':
    case 'En ruta':
      return '#22c55e';
    case 'Inactivo':
    case 'Detenido':
      return '#ef4444';
    default:
      return '#6b7280';
  }
};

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
    backgroundColor: color,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  }}>
    <svg width="16" height="16" viewBox="0 0 256 256" fill="white">
      <path d="M240,104H229.2L201.42,41.5A16,16,0,0,0,186.8,32H69.2a16,16,0,0,0-14.62,9.5L26.8,104H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16V184h96v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V120h8a8,8,0,0,0,0-16ZM69.2,48H186.8l24.89,56H44.31ZM64,200H40V184H64Zm128,0V184h24v16Zm24-32H40V120H216ZM56,144a8,8,0,0,1,8-8H80a8,8,0,0,1,0,16H64A8,8,0,0,1,56,144Zm112,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H176A8,8,0,0,1,168,144Z"/>
    </svg>
  </div>
);

const PlayIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <rect width="14" height="14" rx="7" fill="#1867FF"/>
    <path d="M5.25 4.80802C5.25 4.42212 5.66861 4.18169 6.00194 4.37613L9.75962 6.56811C10.0904 6.76105 10.0904 7.23895 9.75962 7.43189L6.00194 9.62387C5.66861 9.81831 5.25 9.57788 5.25 9.19198V4.80802Z" fill="white"/>
  </svg>
);

const PauseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <rect x="0.5" y="0.5" width="13" height="13" rx="6.5" stroke="#1867FF"/>
    <path d="M5.5 9L5.5 5" stroke="#1867FF" strokeLinecap="round"/>
    <path d="M8.5 9L8.5 5" stroke="#1867FF" strokeLinecap="round"/>
  </svg>
);

const StopIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <rect x="0.545455" y="0.545455" width="12.9091" height="12.9091" rx="6.45455" stroke="#1867FF" strokeWidth="1.09091"/>
    <rect x="4.375" y="4.375" width="5.25" height="5.25" rx="0.363636" fill="#1867FF"/>
  </svg>
);

const MotorIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path
      d="M4.62402 5.50879H11.6768C11.6895 5.50885 11.705 5.5129 11.7207 5.5293C11.7369 5.54628 11.75 5.57342 11.75 5.6084V8.5166H14.3125V6.9375C14.3125 6.56006 14.5994 6.29297 14.9062 6.29297C15.2131 6.29297 15.5 6.56006 15.5 6.9375V12.2344C15.4998 12.6117 15.213 12.8789 14.9062 12.8789C14.5995 12.8789 14.3127 12.6117 14.3125 12.2344V10.5898H11.75V13.4004C11.7499 13.4351 11.7368 13.4616 11.7207 13.4785C11.7049 13.495 11.6895 13.4999 11.6768 13.5H6.76855C6.75658 13.4999 6.74022 13.4948 6.72461 13.4785L5.6543 12.3594C5.45497 12.1508 5.17979 12.0284 4.8877 12.0283H3.57324C3.56051 12.0283 3.54503 12.0242 3.5293 12.0078C3.51307 11.9908 3.50001 11.9637 3.5 11.9287V9.80469H2V9.30078H3.5V6.78223C3.5 6.75013 3.51177 6.72249 3.52734 6.70508L4.57812 5.53223C4.59439 5.51404 4.61162 5.50879 4.62402 5.50879ZM0.75 7.07812C0.866954 7.07813 0.99992 7.18359 1 7.3623V11.7441C0.999834 11.9227 0.866917 12.0283 0.75 12.0283C0.633084 12.0283 0.500166 11.9227 0.5 11.7441V7.3623C0.50008 7.18359 0.633045 7.07812 0.75 7.07812ZM5.09375 2.5H9.40625C9.50596 2.50001 9.62497 2.59126 9.625 2.75195C9.625 2.91269 9.50598 3.00389 9.40625 3.00391H7.5V4.50781H7V3.00391H5.09375C4.99402 3.00391 4.875 2.9127 4.875 2.75195C4.87503 2.59124 4.99403 2.5 5.09375 2.5Z"
      stroke={color}
    />
  </svg>
);

const ReportingIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M7.00003 9.18773C8.20815 9.18773 9.18753 8.20835 9.18753 7.00023C9.18753 5.79211 8.20815 4.81273 7.00003 4.81273C5.7919 4.81273 4.81253 5.79211 4.81253 7.00023C4.81253 8.20835 5.7919 9.18773 7.00003 9.18773Z" fill={color}/>
    <path d="M13.5 7.50003C13.5 7.22389 13.2762 7.00003 13 7.00003H12.6875C12.4114 7.00003 12.1875 6.77618 12.1875 6.50003C12.1875 6.22389 12.4114 6.00003 12.6875 6.00003H13C13.2762 6.00003 13.5 5.77618 13.5 5.50003C13.5 5.22389 13.2762 5.00003 13 5.00003H12.25C11.9739 5.00003 11.75 4.77618 11.75 4.50003C11.75 4.22389 11.9739 4.00003 12.25 4.00003H12.6875" fill={color}/>
  </svg>
);

const StatusIcons: React.FC<{ estado: Unidad['estado'] }> = ({ estado }) => {
  const isActive = estado === 'Activo' || estado === 'En ruta';
  const motorColor = isActive ? '#22c55e' : estado === 'Detenido' ? '#ef4444' : '#9ca3af';
  const reportColor = isActive ? '#22c55e' : '#ef4444';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {estado === 'Activo' || estado === 'En ruta' ? <PlayIcon /> :
       estado === 'Detenido' ? <StopIcon /> : <PauseIcon />}
      <MotorIcon color={motorColor} />
      <ReportingIcon color={reportColor} />
    </div>
  );
};

const SidebarHeader: React.FC<{
  title: string;
  searchText: string;
  setSearchText: (s: string) => void;
  isSearchExpanded: boolean;
  setIsSearchExpanded: (b: boolean) => void;
  filterContent?: React.ReactNode;
  isFiltersOpen?: boolean;
  setIsFiltersOpen?: (b: boolean) => void;
  activeFilterCount?: number;
  showAddButton?: boolean;
}> = ({
  title, searchText, setSearchText, isSearchExpanded, setIsSearchExpanded,
  filterContent, isFiltersOpen = false, setIsFiltersOpen, activeFilterCount = 0,
  showAddButton = false,
}) => (
  <div style={{
    padding: '16px',
    borderBottom: '1px solid #f0f0f0',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  }}>
    <Text style={{
      fontFamily: "'Source Sans 3', sans-serif",
      fontStyle: 'normal',
      fontWeight: 400,
      fontSize: '18px',
      lineHeight: '24px',
      color: '#262626',
      minWidth: 'fit-content',
      height: '24px',
      display: 'flex',
      alignItems: 'center',
      whiteSpace: 'nowrap',
      marginRight: 'auto',
    }}>
      {title}
    </Text>
    <div style={{ display: 'flex', gap: '8px', flex: 1, justifyContent: 'flex-end', minWidth: 0, alignItems: 'center', flexWrap: 'nowrap' }}>
      <div style={{
        position: 'relative',
        width: isSearchExpanded ? SEARCH_BOX_WIDTH : 40,
        transition: 'width 200ms ease',
        overflow: 'visible',
        display: 'flex',
        justifyContent: 'flex-end',
        flexShrink: 0,
      }}>
        {isSearchExpanded ? (
          <Input
            placeholder="Buscar"
            prefix={<Search size={16} />}
            suffix={searchText ? (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setSearchText('')}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#6b7280', padding: 0 }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            ) : null}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onBlur={() => setTimeout(() => setIsSearchExpanded(false), 120)}
            autoFocus
            style={{ width: '100%', height: 40 }}
            data-testid={`input-search-${title.toLowerCase()}`}
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsSearchExpanded(true)}
            style={{ ...toolbarButtonStyle, width: '100%' } as CSSProperties}
            data-testid={`button-search-${title.toLowerCase()}`}
          >
            <Search size={16} />
            {searchText && <span style={badgeBaseStyle} />}
          </button>
        )}
      </div>
      {filterContent && setIsFiltersOpen && (
        <Popover
          content={filterContent}
          trigger="click"
          open={isFiltersOpen}
          onOpenChange={setIsFiltersOpen}
          placement="rightTop"
          arrow={false}
          styles={{ body: { padding: 0, background: 'transparent', boxShadow: 'none', overflow: 'visible' } }}
        >
          <button
            type="button"
            style={{
              ...toolbarButtonStyle,
              border: isFiltersOpen ? '2px solid #1867ff' : toolbarButtonStyle.border,
            } as CSSProperties}
            data-testid={`button-filter-${title.toLowerCase()}`}
          >
            <Filter size={16} />
            {activeFilterCount > 0 && <span style={badgeBaseStyle} />}
          </button>
        </Popover>
      )}
      {showAddButton && (
        <Button
          type="primary"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 36,
            height: 36,
            borderRadius: '8px',
            padding: 0,
            lineHeight: 1,
          }}
          data-testid={`button-add-${title.toLowerCase()}`}
        >
          <Plus size={16} strokeWidth={3} style={{ display: 'block' }} />
        </Button>
      )}
    </div>
  </div>
);

const ActiveSearchBanner: React.FC<{ searchText: string; onClear: () => void }> = ({ searchText, onClear }) => {
  if (!searchText) return null;
  return (
    <div style={{
      backgroundColor: 'rgba(232,243,255,0.95)',
      padding: '16px 16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      color: '#1e293b',
      fontSize: '14px',
      boxShadow: '0 12px 24px rgba(30,41,59,0.06)',
      backdropFilter: 'blur(4px)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
        <Search size={18} color="#1867ff" />
        <span>Búsqueda activa: <strong>"{searchText}"</strong></span>
      </div>
      <button
        type="button"
        onClick={onClear}
        style={{ border: 'none', background: 'transparent', color: '#1867ff', fontWeight: 600, cursor: 'pointer', padding: 0 }}
      >
        Limpiar
      </button>
    </div>
  );
};

const FilterPanel: React.FC<{
  tipo: string;
  hasActiveFilters: boolean;
  onClear: () => void;
  children: React.ReactNode;
}> = ({ tipo, hasActiveFilters, onClear, children }) => (
  <div style={{ position: 'relative' }}>
    <div style={{
      position: 'absolute', left: -10, top: 28,
      width: 0, height: 0,
      borderTop: '10px solid transparent',
      borderBottom: '10px solid transparent',
      borderRight: '10px solid #fff',
      filter: 'drop-shadow(0 3px 6px rgba(15,23,42,0.2))',
    }} />
    <div style={{
      width: 400, padding: '20px 24px 24px', borderRadius: 20,
      backgroundColor: '#ffffff',
      boxShadow: '0 25px 60px rgba(15,23,42,0.15)',
      border: '1px solid #eef0f4',
      display: 'flex', flexDirection: 'column', gap: 0,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingBottom: 16, borderBottom: '1px solid #f1f5f9', marginBottom: 20,
      }}>
        <span style={{ fontSize: 16, fontWeight: 600, color: '#0f172a' }}>Filtrar {tipo}</span>
        <button
          type="button"
          disabled={!hasActiveFilters}
          onClick={onClear}
          style={{
            border: 'none', background: 'transparent',
            color: hasActiveFilters ? '#1867ff' : '#9ca3af',
            fontWeight: 500, fontSize: 14,
            cursor: hasActiveFilters ? 'pointer' : 'default', padding: 0,
          }}
        >
          Limpiar filtros
        </button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {children}
      </div>
    </div>
  </div>
);

const FilterRow: React.FC<{ icon: React.ReactNode; label: string; children: React.ReactNode }> = ({ icon, label, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 24, minHeight: 44 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0, width: 110 }}>
      <span style={{ display: 'flex', alignItems: 'center', color: '#64748b' }}>{icon}</span>
      <span style={{ fontWeight: 500, color: '#0f172a', fontSize: 15 }}>{label}</span>
    </div>
    <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-start', width: '100%', minWidth: 0 }}>
      {children}
    </div>
  </div>
);

interface TelematicaField {
  label: string;
  value: string;
  sub?: boolean;
  badge?: boolean;
  link?: boolean;
}

interface TelematicaSection {
  title: string;
  icon: React.ReactNode;
  fields: TelematicaField[];
}

const TelematicaTab: React.FC<{ unidad: Unidad | undefined }> = ({ unidad }) => {
  if (!unidad) {
    return <div style={{ padding: 32, textAlign: 'center' }}><Empty description="Selecciona una unidad para ver sus datos telemáticos" image={Empty.PRESENTED_IMAGE_SIMPLE} /></div>;
  }
  const badge = getEstadoBadge(unidad.estado);
  const sections: TelematicaSection[] = [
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
        <div key={section.title} style={sIdx > 0 ? { borderTop: '1px solid #f0f0f0', paddingTop: 16, marginTop: 16 } : {}}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            {section.icon}
            <span style={{ fontSize: 16, fontWeight: 600, color: '#262626' }}>{section.title}</span>
          </div>
          {section.fields.map(field => (
            <div key={field.label} style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#262626', flex: 1 }}>{field.label}</span>
              <div style={{ fontSize: 14, fontWeight: field.link ? 600 : 400, color: field.link ? ACTION_BLUE : '#595959' }}>
                {field.badge ? (
                  <Tag style={{ background: badge.bg, color: badge.color, border: `1px solid ${badge.color}`, fontWeight: 500, borderRadius: 12, padding: '2px 12px' }}>{field.value}</Tag>
                ) : (
                  <span>{field.value}</span>
                )}
                {field.sub && <span style={{ fontSize: 12, color: '#9ca3af', marginLeft: 4 }}>/ {formatLastReport(unidad.lastReportMinutes)}</span>}
              </div>
            </div>
          ))}
        </div>
      ))}
      <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 16, marginTop: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <svg width="20" height="20" viewBox="0 0 256 256" fill={unidad.lastReportMinutes <= 30 ? '#22c55e' : '#9ca3af'}>
          <path d="M140,200a12,12,0,1,1-12-12A12,12,0,0,1,140,200ZM176,56.44A107.08,107.08,0,0,0,80,56.44a8,8,0,1,0,10,12.48,91.08,91.08,0,0,1,76,0,8,8,0,1,0,10-12.48Z"/>
        </svg>
        <span style={{ fontSize: 14, fontWeight: 500, color: unidad.lastReportMinutes <= 30 ? '#22c55e' : '#9ca3af' }}>
          {unidad.lastReportMinutes <= 30 ? 'Conectado' : 'Sin conexión'}
        </span>
      </div>
    </div>
  );
};

const UnidadTab: React.FC<{ unidad: Unidad | undefined }> = ({ unidad }) => {
  if (!unidad) return <div style={{ padding: 32, textAlign: 'center' }}><Empty description="Selecciona una unidad" image={Empty.PRESENTED_IMAGE_SIMPLE} /></div>;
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
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filterSeveridades, setFilterSeveridades] = useState<string[]>([]);
  const [filterEstado, setFilterEstado] = useState<'abiertos' | 'cerrados' | null>(null);

  const hasActiveFilters = filterSeveridades.length > 0 || filterEstado !== null;
  const activeFilterCount = (filterSeveridades.length > 0 ? 1 : 0) + (filterEstado ? 1 : 0);

  const filtered = useMemo(() => {
    let evts = unidadId ? eventos.filter(e => e.unidadId === unidadId) : eventos;
    if (search) evts = evts.filter(e => e.evento.toLowerCase().includes(search.toLowerCase()));
    if (filterSeveridades.length) evts = evts.filter(e => filterSeveridades.includes(e.severidad));
    if (filterEstado === 'abiertos') evts = evts.filter(e => e.status !== 'Cerrado');
    if (filterEstado === 'cerrados') evts = evts.filter(e => e.status === 'Cerrado');
    return evts;
  }, [eventos, unidadId, search, filterSeveridades, filterEstado]);

  const handleClearFilters = () => { setFilterSeveridades([]); setFilterEstado(null); };

  const filterContent = (
    <FilterPanel tipo="eventos" hasActiveFilters={hasActiveFilters} onClear={handleClearFilters}>
      <FilterRow icon={<CheckCircle size={20} />} label="Estado">
        <div style={{ display: 'flex', gap: 0, width: '100%', borderRadius: 8, border: '1px solid #e2e4ea', backgroundColor: '#ffffff', overflow: 'hidden' }}>
          {(['abiertos', 'cerrados'] as const).map((estado, index) => {
            const isActive = filterEstado === estado;
            return (
              <button
                key={estado}
                type="button"
                onClick={() => setFilterEstado(isActive ? null : estado)}
                style={{
                  flex: 1, padding: '8px 20px', border: 'none',
                  borderLeft: index > 0 ? '1px solid #e2e4ea' : 'none',
                  fontWeight: 500, fontSize: 14, cursor: 'pointer', textAlign: 'center',
                  backgroundColor: isActive ? '#1867ff' : '#ffffff',
                  color: isActive ? '#ffffff' : '#64748b',
                  transition: 'all 0.15s ease',
                }}
              >
                {estado === 'abiertos' ? 'Abiertos' : 'Cerrados'}
              </button>
            );
          })}
        </div>
      </FilterRow>
      <FilterRow icon={<AlertCircle size={20} />} label="Severidad">
        <Select
          mode="multiple"
          placeholder="Todas"
          value={filterSeveridades}
          onChange={setFilterSeveridades}
          style={{ width: '100%' }}
          options={['Alta', 'Media', 'Baja', 'Informativa'].map(s => ({ label: s, value: s }))}
          tagRender={(props) => (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 4, backgroundColor: '#dbeafe', color: '#2563eb', fontSize: 13, fontWeight: 500, marginRight: 4 }}>
              {props.label}
              <span onClick={props.onClose} style={{ cursor: 'pointer', marginLeft: 2 }}>×</span>
            </span>
          )}
        />
      </FilterRow>
    </FilterPanel>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <SidebarHeader
        title={unidadId ? 'Eventos' : 'Eventos'}
        searchText={search}
        setSearchText={setSearch}
        isSearchExpanded={isSearchExpanded}
        setIsSearchExpanded={setIsSearchExpanded}
        filterContent={filterContent}
        isFiltersOpen={isFiltersOpen}
        setIsFiltersOpen={setIsFiltersOpen}
        activeFilterCount={activeFilterCount}
      />
      <ActiveSearchBanner searchText={search} onClear={() => setSearch('')} />
      <div style={{
        boxSizing: 'border-box', display: 'flex', flexDirection: 'row', alignItems: 'center',
        padding: '0 18px', height: '40px', background: '#fafafa',
        borderBottom: '1px solid #f0f0f0', fontSize: '14px', fontWeight: 600,
        color: 'rgba(37, 37, 37, 0.88)', flexShrink: 0, position: 'relative',
      }}>
        <div style={{ width: '64px', minWidth: '64px', flexShrink: 0, textAlign: 'center', padding: '0 8px' }}>Sev.</div>
        <div style={{ width: '160px', minWidth: '160px', flexShrink: 0, paddingLeft: 0, paddingRight: '8px' }}>Evento</div>
        <div style={{ flex: 1, padding: '0 8px' }}>Estado</div>
        <button
          type="button"
          style={{
            position: 'absolute', right: 0, top: 0, width: '40px', height: '40px',
            background: '#fafafa', border: 'none', borderBottom: '1px solid rgba(0, 0, 0, 0.04)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', padding: 0, color: '#4b5563', transition: 'background 0.18s, color 0.18s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#e8f0ff'; e.currentTarget.style.color = '#2563eb'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = '#fafafa'; e.currentTarget.style.color = '#4b5563'; }}
          data-testid="button-config-events"
        >
          <TableSettingsIcon size={14} />
        </button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'auto', scrollbarWidth: 'thin', scrollbarColor: '#cbd5e1 #f1f5f9', position: 'relative' }}>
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
                  display: 'flex', height: ROW_HEIGHT_PX, alignItems: 'center',
                  borderBottom: '1px solid #f0f0f0', cursor: 'pointer', transition: 'background 0.15s',
                  padding: '0 18px',
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#f9fafb')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#fff')}
              >
                <div style={{ width: 64, minWidth: 64, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 8px' }}>
                  <svg width="32" height="32" viewBox="-2 -2 30 30">
                    <path d={OCTAGON_PATH} fill={sev.bg} stroke="transparent" strokeWidth="2"/>
                  </svg>
                </div>
                <div style={{ width: 160, minWidth: 160, flexShrink: 0, paddingLeft: 0, paddingRight: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: ACTION_BLUE, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {evt.evento}
                  </div>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                    {dayjs(evt.fechaCreacion).format('DD/MM/YYYY HH:mm')}
                  </div>
                </div>
                <div style={{ flex: 1, padding: '0 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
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
        <Button type="link" size="small" onClick={() => onToggleAll(!allVisible)} style={{ color: ACTION_BLUE, fontSize: 14 }} data-testid="button-toggle-all-historial">
          {allVisible ? 'Deseleccionar todo' : 'Seleccionar todo'}
        </Button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'thin', scrollbarColor: '#cbd5e1 #f1f5f9' }}>
        {historial.map((entry, idx) => (
          <div
            key={entry.date}
            data-testid={`historial-row-${idx}`}
            onClick={() => onToggle(idx)}
            style={{
              display: 'flex', alignItems: 'center', height: ROW_HEIGHT_PX, padding: '0 16px',
              borderBottom: '1px solid #f0f0f0', cursor: 'pointer',
              backgroundColor: entry.visible ? SELECTED_ROW_BG : '#fff',
              borderLeft: entry.visible ? `4px solid ${SELECTED_ROW_BORDER}` : '4px solid transparent',
              gap: 12, transition: 'background 0.15s',
            }}
          >
            <div style={{ color: entry.visible ? ACTION_BLUE : '#d1d5db' }}>
              {entry.visible ? <Eye size={16} /> : <EyeOff size={16} />}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#1f2937' }}>{dayjs(entry.date).format('DD [de] MMMM')}</div>
              <div style={{ fontSize: 12, color: '#9ca3af' }}>{entry.dayOfWeek}</div>
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#374151' }}>{entry.distance} km</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const UnitRowMenu: React.FC<{ unitId: string; unitName: string }> = ({ unitId, unitName }) => {
  const [open, setOpen] = useState(false);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [consoleTab, setConsoleTab] = useState<'activity' | 'commands' | 'connectivity'>('activity');

  const openConsole = (tab: 'activity' | 'commands' | 'connectivity') => {
    setConsoleTab(tab);
    setConsoleOpen(true);
    setOpen(false);
  };

  const menuContent = (
    <div style={{
      width: 260,
      padding: '8px 0',
      borderRadius: 12,
      backgroundColor: '#ffffff',
      boxShadow: '0 12px 40px rgba(15,23,42,0.18)',
      border: '1px solid #f0f0f0',
      fontFamily: "'Source Sans 3', sans-serif",
    }}>
      {[
        { icon: <Route size={18} strokeWidth={2} />, label: 'Ver recorrido de hoy', divider: true },
        { icon: <ExternalLink size={18} strokeWidth={2} />, label: 'Compartir ubicación', divider: true },
        { icon: <Monitor size={18} strokeWidth={1.5} />, label: 'Consola del dispositivo', suffixIcon: <ExternalLink size={14} strokeWidth={1.5} />, divider: true, action: () => openConsole('activity') },
      ].map((action, idx) => (
        <React.Fragment key={action.label}>
          <div
            data-testid={`menu-action-${unitId}-${idx}`}
            onClick={(e) => { e.stopPropagation(); if (action.action) action.action(); else setOpen(false); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px',
              cursor: 'pointer',
              color: '#1f2937',
              fontSize: 14, fontWeight: 400, transition: 'background 0.12s',
            }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#f5f7fa'; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
          >
            <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>{action.icon}</span>
            <span style={{ flex: 1 }}>{action.label}</span>
            {action.suffixIcon && <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>{action.suffixIcon}</span>}
          </div>
          {action.divider && <div style={{ height: 1, background: '#f0f0f0', margin: '4px 0' }} />}
        </React.Fragment>
      ))}
      {[
        { icon: <Send size={16} strokeWidth={1.5} />, label: 'Enviar comando', action: () => openConsole('commands') },
        { icon: <Terminal size={16} strokeWidth={1.5} />, label: 'Actividad del dispositivo', action: () => openConsole('activity') },
        { icon: <Wifi size={16} strokeWidth={1.5} />, label: 'Histórico de conectividad', action: () => openConsole('connectivity') },
      ].map((sub, idx) => (
        <div
          key={sub.label}
          data-testid={`menu-sub-${unitId}-${idx}`}
          onClick={(e) => { e.stopPropagation(); sub.action(); }}
          style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px 8px 44px',
            cursor: 'pointer', color: '#667085', fontSize: 13, fontWeight: 400,
            transition: 'background 0.12s',
          }}
          onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#f5f7fa'; }}
          onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
        >
          <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>{sub.icon}</span>
          <span>{sub.label}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div onClick={(e) => e.stopPropagation()} style={{ display: 'inline-flex' }}>
      <Popover
        content={menuContent}
        trigger="click"
        open={open}
        onOpenChange={setOpen}
        placement="bottomRight"
        arrow={false}
        overlayInnerStyle={{ padding: 0, background: 'transparent', boxShadow: 'none', border: 'none' }}
      >
        <button
          type="button"
          data-testid={`button-ellipsis-${unitId}`}
          onClick={(e) => { e.stopPropagation(); setOpen(!open); }}
          style={{
            width: 28,
            height: 28,
            border: 'none',
            background: 'transparent',
            borderRadius: 6,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#9ca3af',
            padding: 0,
            flexShrink: 0,
            transition: 'background 0.15s, color 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#f3f4f6'; e.currentTarget.style.color = '#4b5563'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#9ca3af'; }}
        >
          <MoreVertical size={16} />
        </button>
      </Popover>
      <DeviceConsoleModal
        open={consoleOpen}
        onClose={() => setConsoleOpen(false)}
        unitName={unitName}
        unitLabel={unitName}
        defaultTab={consoleTab}
      />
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
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filterEstado, setFilterEstado] = useState<string[]>([]);

  const selectedUnit = unidades.find(u => u.id === selectedUnidadId);

  const hasActiveFilters = filterEstado.length > 0;
  const activeFilterCount = filterEstado.length > 0 ? 1 : 0;

  const tabs: { key: 'telematica' | 'unidad' | 'eventos' | 'historial'; label: string }[] = [
    { key: 'telematica', label: 'Telemática' },
    { key: 'unidad', label: 'Unidad' },
    { key: 'eventos', label: 'Eventos' },
    { key: 'historial', label: 'Historial' },
  ];

  const filteredUnits = useMemo(() => {
    let units = unidades;
    if (searchText) units = units.filter(u => u.nombre.toLowerCase().includes(searchText.toLowerCase()));
    if (filterEstado.length) units = units.filter(u => filterEstado.includes(u.estado));
    return units;
  }, [unidades, searchText, filterEstado]);

  const stats = useMemo(() => ({
    activo: unidades.filter(u => u.estado === 'Activo').length,
    inactivo: unidades.filter(u => u.estado === 'Inactivo').length,
    enRuta: unidades.filter(u => u.estado === 'En ruta').length,
    detenido: unidades.filter(u => u.estado === 'Detenido').length,
  }), [unidades]);

  const filterContent = (
    <FilterPanel tipo="unidades" hasActiveFilters={hasActiveFilters} onClear={() => setFilterEstado([])}>
      <FilterRow icon={<CheckCircle size={20} />} label="Estado">
        <Select
          mode="multiple"
          placeholder="Todos"
          value={filterEstado}
          onChange={setFilterEstado}
          style={{ width: '100%' }}
          options={['Activo', 'Inactivo', 'En ruta', 'Detenido'].map(s => ({ label: s, value: s }))}
          tagRender={(props) => (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 4, backgroundColor: '#dbeafe', color: '#2563eb', fontSize: 13, fontWeight: 500, marginRight: 4 }}>
              {props.label}
              <span onClick={props.onClose} style={{ cursor: 'pointer', marginLeft: 2 }}>×</span>
            </span>
          )}
        />
      </FilterRow>
    </FilterPanel>
  );

  if (!selectedUnidadId) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <SidebarHeader
          title="Unidades"
          searchText={searchText}
          setSearchText={setSearchText}
          isSearchExpanded={isSearchExpanded}
          setIsSearchExpanded={setIsSearchExpanded}
          filterContent={filterContent}
          isFiltersOpen={isFiltersOpen}
          setIsFiltersOpen={setIsFiltersOpen}
          activeFilterCount={activeFilterCount}
          showAddButton
        />
        <ActiveSearchBanner searchText={searchText} onClear={() => setSearchText('')} />

        <div style={{
          boxSizing: 'border-box', display: 'flex', flexDirection: 'row', alignItems: 'center',
          padding: '0 18px', height: '40px', background: '#fafafa',
          borderBottom: '1px solid #f0f0f0', fontSize: '14px', fontWeight: 600,
          color: 'rgba(37, 37, 37, 0.88)', flexShrink: 0, position: 'relative',
        }}>
          <div style={{ width: '170px', minWidth: '170px', flexShrink: 0 }}><span>Unidad</span></div>
          <div style={{ width: '160px', flexShrink: 0 }}>Última posición</div>
          <div style={{ width: '90px', flexShrink: 0 }}><span>Estado</span></div>
          <button
            type="button"
            style={{
              position: 'absolute', right: 0, top: 0, width: '40px', height: '40px',
              background: '#fafafa', border: 'none', borderBottom: '1px solid rgba(0, 0, 0, 0.04)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', padding: 0, color: '#4b5563', transition: 'background 0.18s, color 0.18s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#e8f0ff'; e.currentTarget.style.color = '#2563eb'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#fafafa'; e.currentTarget.style.color = '#4b5563'; }}
            data-testid="button-config-units"
          >
            <TableSettingsIcon size={14} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', overflowX: 'auto', scrollbarWidth: 'thin', scrollbarColor: '#cbd5e1 #f1f5f9', position: 'relative' }}>
          {filteredUnits.map(unit => {
            const vehicleColor = getVehicleIconColor(unit.estado);
            const isSelected = selectedUnidadId === unit.id;
            return (
              <div
                key={unit.id}
                data-testid={`unit-row-${unit.id}`}
                onClick={() => { setSelectedUnidadId(unit.id); setActiveTab('telematica'); }}
                style={{
                  display: 'flex', alignItems: 'center', height: ROW_HEIGHT_PX, padding: '0 18px',
                  borderBottom: '1px solid #f0f0f0', cursor: 'pointer',
                  backgroundColor: isSelected ? SELECTED_ROW_BG : '#fff',
                  borderLeft: isSelected ? `4px solid ${SELECTED_ROW_BORDER}` : '4px solid transparent',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => { if (!isSelected) e.currentTarget.style.backgroundColor = '#f9fafb'; }}
                onMouseLeave={e => { if (!isSelected) e.currentTarget.style.backgroundColor = '#fff'; }}
              >
                <div style={{ width: '170px', minWidth: '170px', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <BusIcon color={vehicleColor} />
                  <Link
                    href={`/unidades/${unit.id}?tab=telematica`}
                    style={{
                      color: '#2563eb', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap', lineHeight: 1.4, textDecoration: 'none', cursor: 'pointer', fontSize: '14px',
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {unit.nombre}
                  </Link>
                </div>
                <div style={{ width: '160px', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px' }}>
                  <span style={{ fontWeight: 600, color: '#1f2937' }}>
                    {new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span style={{ color: '#9ca3af', fontWeight: 400, fontSize: '10px' }}>
                    / {formatLastReport(unit.lastReportMinutes)}
                  </span>
                </div>
                <div style={{ width: '90px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                  <StatusIcons estado={unit.estado} />
                  <UnitRowMenu unitId={unit.id} unitName={unit.nombre} />
                </div>
              </div>
            );
          })}
        </div>

        <div style={{
          height: 80, borderTop: '1px solid #e5e7eb', padding: '12px 16px',
          background: '#ffffff', display: 'flex', flexWrap: 'wrap', alignItems: 'center',
          gap: 12, fontSize: 13, color: '#6b7280',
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
        <Button type="text" size="small" onClick={() => setSelectedUnidadId(null)} data-testid="button-back-units" style={{ color: '#6b7280' }}>
          <ChevronLeft size={16} />
        </Button>
        <span style={{ fontWeight: 600, fontSize: 16, color: '#262626' }}>{selectedUnit?.nombre}</span>
      </div>
      <div style={{
        height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-around',
        borderBottom: '1px solid #e5e7eb', background: '#ffffff',
      }}>
        {tabs.map(tab => {
          const isActive = activeTab === tab.key;
          return (
            <div
              key={tab.key}
              data-testid={`tab-${tab.key}`}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '16px 0', fontSize: 14, lineHeight: '1.5',
                fontWeight: isActive ? 600 : 400, color: isActive ? '#111827' : '#6b7280',
                cursor: 'pointer', position: 'relative',
              }}
            >
              {tab.label}
              {isActive && <div style={{ position: 'absolute', bottom: -1, left: 0, right: 0, height: 3, background: '#3b82f6', borderRadius: '3px 3px 0 0' }} />}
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
  <div style={{ height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 45px rgba(15, 23, 42, 0.22)' }}>
    <EventosTab eventos={eventos} unidadId={null} />
  </div>
);

const ZonasSectionSidebar: React.FC<{ zonas: Zona[]; onToggle: (id: string) => void }> = ({ zonas, onToggle }) => {
  const [searchText, setSearchText] = useState('');
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filterTags, setFilterTags] = useState<string[]>([]);

  const hasActiveFilters = filterTags.length > 0;

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    zonas.forEach(z => z.etiquetas.forEach(t => tags.add(t)));
    return Array.from(tags);
  }, [zonas]);

  const filtered = useMemo(() => {
    let z = zonas;
    if (searchText) z = z.filter(zona => zona.nombre.toLowerCase().includes(searchText.toLowerCase()));
    if (filterTags.length) z = z.filter(zona => zona.etiquetas.some(t => filterTags.includes(t)));
    return z;
  }, [zonas, searchText, filterTags]);

  const visibleCount = filtered.filter(z => z.visible).length;

  const filterContent = (
    <FilterPanel tipo="zonas" hasActiveFilters={hasActiveFilters} onClear={() => setFilterTags([])}>
      <FilterRow icon={<TagIcon size={20} />} label="Etiquetas">
        <Select
          mode="multiple"
          placeholder="Todas"
          value={filterTags}
          onChange={setFilterTags}
          style={{ width: '100%' }}
          options={allTags.map(t => ({ label: t, value: t }))}
          tagRender={(props) => (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 4, backgroundColor: '#dbeafe', color: '#2563eb', fontSize: 13, fontWeight: 500, marginRight: 4 }}>
              {props.label}
              <span onClick={props.onClose} style={{ cursor: 'pointer', marginLeft: 2 }}>×</span>
            </span>
          )}
        />
      </FilterRow>
    </FilterPanel>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <SidebarHeader
        title="Zonas"
        searchText={searchText}
        setSearchText={setSearchText}
        isSearchExpanded={isSearchExpanded}
        setIsSearchExpanded={setIsSearchExpanded}
        filterContent={filterContent}
        isFiltersOpen={isFiltersOpen}
        setIsFiltersOpen={setIsFiltersOpen}
        activeFilterCount={filterTags.length}
        showAddButton
      />
      <ActiveSearchBanner searchText={searchText} onClear={() => setSearchText('')} />

      <div style={{
        boxSizing: 'border-box', display: 'flex', flexDirection: 'row', alignItems: 'center',
        padding: '0 18px', height: '40px', background: '#fafafa',
        borderBottom: '1px solid #f0f0f0', fontSize: '14px', fontWeight: 600,
        color: 'rgba(37, 37, 37, 0.88)', flexShrink: 0, position: 'relative',
      }}>
        <div style={{ flex: 1 }}>Zona</div>
        <div style={{ width: '80px', textAlign: 'center' }}>Visible</div>
        <button
          type="button"
          style={{
            position: 'absolute', right: 0, top: 0, width: '40px', height: '40px',
            background: '#fafafa', border: 'none', borderBottom: '1px solid rgba(0, 0, 0, 0.04)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', padding: 0, color: '#4b5563', transition: 'background 0.18s, color 0.18s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#e8f0ff'; e.currentTarget.style.color = '#2563eb'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = '#fafafa'; e.currentTarget.style.color = '#4b5563'; }}
          data-testid="button-config-zones"
        >
          <TableSettingsIcon size={14} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'auto', scrollbarWidth: 'thin', scrollbarColor: '#cbd5e1 #f1f5f9', position: 'relative' }}>
        {filtered.map(zona => (
          <div
            key={zona.id}
            data-testid={`zone-row-${zona.id}`}
            style={{
              display: 'flex', alignItems: 'center', height: ROW_HEIGHT_PX,
              borderBottom: '1px solid #e5e7eb', transition: 'background 0.15s', cursor: 'pointer',
              padding: '0 18px',
            }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#f9fafb'; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#fff'; }}
          >
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, backgroundColor: zona.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <MapPin size={16} color="white" fill="white" />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: '#2563eb', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {zona.nombre}
                </div>
                <div style={{ fontSize: 12, color: '#9ca3af', display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {zona.etiquetas.slice(0, 3).map(t => (
                    <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 4, backgroundColor: '#dbeafe', color: '#2563eb', fontSize: 13, fontWeight: 500 }}>{t}</span>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ width: 80, display: 'flex', justifyContent: 'center' }}>
              <Switch size="small" checked={zona.visible} onChange={() => onToggle(zona.id)} data-testid={`toggle-zone-${zona.id}`} />
            </div>
          </div>
        ))}
      </div>

      <div style={{
        padding: '16px 18px', borderTop: '1px solid #e5e7eb', backgroundColor: '#ffffff', flexShrink: 0, display: 'flex', alignItems: 'center',
      }}>
        <div style={{ width: '100%' }}>
          <div style={{ fontWeight: 700, fontSize: '16px', color: '#1e293b', marginBottom: '4px' }}>Zonas</div>
          <div style={{ fontSize: '14px', color: '#475569', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span>Visibles: <strong>{visibleCount}</strong></span>
            <span style={{ color: '#cbd5e1' }}>•</span>
            <span>Total: <strong>{zonas.length}</strong></span>
          </div>
        </div>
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
          unidades={unidades} eventos={eventos} historial={historial}
          onToggleHistorial={onToggleHistorial} onToggleAllHistorial={onToggleAllHistorial}
        />
      )}
      {activeSection === 'eventos' && <EventosSectionSidebar eventos={eventos} />}
      {activeSection === 'zonas' && <ZonasSectionSidebar zonas={zonas} onToggle={onToggleZona} />}
    </div>
  );
};

export default MonitoringSidebar;
