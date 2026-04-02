import React, { useState } from 'react';
import { Tooltip, Popover, Switch } from 'antd';
import { Maximize, Layers, Tag, Route, Crosshair, LayoutGrid, MapPin, Filter, ZoomIn, ZoomOut } from 'lucide-react';
import { useMonitoringStore } from '../../lib/monitoringStore';

interface ToolbarButtonProps {
  icon: React.ReactNode;
  tooltip: string;
  active?: boolean;
  onClick?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  isOnly?: boolean;
  hasIndicator?: boolean;
  testId: string;
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  icon, tooltip, active, onClick, isFirst, isLast, isOnly, hasIndicator, testId,
}) => {
  const [pressed, setPressed] = useState(false);

  const borderRadius = isOnly
    ? '12px'
    : isFirst
      ? '12px 12px 0 0'
      : isLast
        ? '0 0 12px 12px'
        : '0';

  return (
    <Tooltip title={tooltip} placement="left" color="#1F1F1F" mouseEnterDelay={2}>
      <div
        data-testid={testId}
        onClick={onClick}
        onMouseDown={() => setPressed(true)}
        onMouseUp={() => setTimeout(() => setPressed(false), 120)}
        style={{
          width: 48,
          height: 48,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: active ? '#1867FF' : '#FFFFFF',
          color: active ? '#FFFFFF' : '#1867FF',
          cursor: 'pointer',
          borderRadius,
          borderBottom: !isLast && !isOnly ? '1px solid #f0f0f0' : 'none',
          transition: 'transform 150ms ease, box-shadow 150ms ease, background-color 150ms ease',
          transform: pressed ? 'scale(0.96)' : 'scale(1)',
          position: 'relative',
        }}
        onMouseEnter={e => {
          if (!active) e.currentTarget.style.background = '#F9FAFB';
        }}
        onMouseLeave={e => {
          if (!active) e.currentTarget.style.background = active ? '#1867FF' : '#FFFFFF';
          setPressed(false);
        }}
      >
        {icon}
        {hasIndicator && (
          <div style={{
            position: 'absolute', top: 4, right: 4,
            width: 8, height: 8, borderRadius: '50%', background: '#36CFC9',
          }} />
        )}
      </div>
    </Tooltip>
  );
};

interface PopoverButtonProps {
  icon: React.ReactNode;
  tooltip: string;
  content: React.ReactNode;
  isFirst?: boolean;
  isLast?: boolean;
  isOnly?: boolean;
  hasIndicator?: boolean;
  testId: string;
}

const PopoverButton: React.FC<PopoverButtonProps> = ({
  icon, tooltip, content, isFirst, isLast, isOnly, hasIndicator, testId,
}) => {
  const [open, setOpen] = useState(false);

  const borderRadius = isOnly
    ? '12px'
    : isFirst
      ? '12px 12px 0 0'
      : isLast
        ? '0 0 12px 12px'
        : '0';

  return (
    <Popover content={content} trigger="click" placement="left" open={open} onOpenChange={setOpen}>
      <Tooltip title={!open ? tooltip : undefined} placement="left" color="#1F1F1F" mouseEnterDelay={2}>
        <div
          data-testid={testId}
          style={{
            width: 48, height: 48,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: '#FFFFFF', color: '#1867FF', cursor: 'pointer',
            borderRadius,
            borderBottom: !isLast && !isOnly ? '1px solid #f0f0f0' : 'none',
            boxShadow: open ? 'inset 0 0 0 2px #1867FF' : 'none',
            transition: 'transform 150ms ease, box-shadow 150ms ease, background-color 150ms ease',
            position: 'relative',
          }}
          onMouseEnter={e => { if (!open) e.currentTarget.style.background = '#F9FAFB'; }}
          onMouseLeave={e => { if (!open) e.currentTarget.style.background = '#FFFFFF'; }}
        >
          {icon}
          {hasIndicator && (
            <div style={{
              position: 'absolute', top: 4, right: 4,
              width: 8, height: 8, borderRadius: '50%', background: '#36CFC9',
            }} />
          )}
        </div>
      </Tooltip>
    </Popover>
  );
};

const MapToolbar: React.FC = () => {
  const {
    showVehicles, showEvents, showZones,
    setShowVehicles, setShowEvents, setShowZones,
    showEventLabels, showUnitLabels, showZoneLabels,
    setShowEventLabels, setShowUnitLabels, setShowZoneLabels,
    showTrail, setShowTrail, followUnit, setFollowUnit,
  } = useMonitoringStore();

  const layersContent = (
    <div style={{ width: 200, padding: 4 }}>
      <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 13, color: '#0f172a' }}>Capas</div>
      {[
        { label: 'Vehículos', checked: showVehicles, onChange: setShowVehicles },
        { label: 'Eventos', checked: showEvents, onChange: setShowEvents },
        { label: 'Zonas', checked: showZones, onChange: setShowZones },
      ].map(item => (
        <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
          <span style={{ fontSize: 13, color: '#374151' }}>{item.label}</span>
          <Switch size="small" checked={item.checked} onChange={item.onChange} />
        </div>
      ))}
    </div>
  );

  const labelsContent = (
    <div style={{ width: 200, padding: 4 }}>
      <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 13, color: '#0f172a' }}>Etiquetas</div>
      {[
        { label: 'Eventos', checked: showEventLabels, onChange: setShowEventLabels },
        { label: 'Unidades', checked: showUnitLabels, onChange: setShowUnitLabels },
        { label: 'Zonas', checked: showZoneLabels, onChange: setShowZoneLabels },
      ].map(item => (
        <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
          <span style={{ fontSize: 13, color: '#374151' }}>{item.label}</span>
          <Switch size="small" checked={item.checked} onChange={item.onChange} />
        </div>
      ))}
    </div>
  );

  const groupStyle: React.CSSProperties = {
    overflow: 'hidden',
    borderRadius: 12,
    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
  };

  return (
    <>
      <div style={{
        position: 'absolute', right: 16, top: 16, zIndex: 1000,
        display: 'flex', flexDirection: 'column', gap: 12,
      }}>
        <div style={groupStyle}>
          <ToolbarButton icon={<Maximize size={20} />} tooltip="Pantalla completa" testId="button-fullscreen" isOnly />
        </div>
        <div style={groupStyle}>
          <PopoverButton icon={<Layers size={20} />} tooltip="Capas" content={layersContent} testId="button-layers" isOnly />
        </div>
        <div style={groupStyle}>
          <PopoverButton icon={<Tag size={20} />} tooltip="Etiquetas" content={labelsContent} testId="button-labels" isFirst />
          <ToolbarButton icon={<Route size={20} />} tooltip="Estela" active={showTrail} onClick={() => setShowTrail(!showTrail)} testId="button-trail" isLast />
        </div>
        <div style={groupStyle}>
          <PopoverButton icon={<Filter size={20} />} tooltip="Filtrar zonas" content={<div style={{ padding: 8, fontSize: 13 }}>Filtro de zonas</div>} testId="button-filter-zones" isOnly />
        </div>
      </div>
      <div style={{
        position: 'absolute', right: 16, bottom: 16, zIndex: 1000,
        display: 'flex', flexDirection: 'column', gap: 12,
      }}>
        <div style={groupStyle}>
          <ToolbarButton icon={<Crosshair size={20} />} tooltip="Seguir unidad" active={followUnit} onClick={() => setFollowUnit(!followUnit)} testId="button-follow-unit" isFirst />
          <ToolbarButton icon={<LayoutGrid size={20} />} tooltip="Centrar objetos" testId="button-fit-objects" />
          <ToolbarButton icon={<MapPin size={20} />} tooltip="Centrar zonas" testId="button-fit-zones" isLast />
        </div>
        <div style={groupStyle}>
          <ToolbarButton icon={<ZoomIn size={20} />} tooltip="Acercar" testId="button-zoom-in" isFirst />
          <ToolbarButton icon={<ZoomOut size={20} />} tooltip="Alejar" testId="button-zoom-out" isLast />
        </div>
      </div>
    </>
  );
};

export default MapToolbar;
