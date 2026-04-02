import React, { useState } from 'react';
import { Tooltip, Popover, Switch } from 'antd';
import { useMonitoringStore } from '../../lib/monitoringStore';

const FullscreenIcon = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
    <path d="M200,48H56A16,16,0,0,0,40,64V192a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V64A16,16,0,0,0,200,48Zm0,144H56V64H200V192ZM96,80a8,8,0,0,0-8,8v16a8,8,0,0,1-16,0V88A24,24,0,0,1,96,64h16a8,8,0,0,1,0,16Zm72,96a8,8,0,0,0,8-8V152a8,8,0,0,1,16,0v16a24,24,0,0,1-24,24H152a8,8,0,0,1,0-16Z"/>
  </svg>
);

const StackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
    <path d="M220,169.09l-92,53.65L36,169.09a8,8,0,0,0-8,13.82l96,56a8,8,0,0,0,8.06,0l96-56a8,8,0,1,0-8.06-13.82ZM220,121.09l-92,53.65L36,121.09a8,8,0,0,0-8,13.82l96,56a8,8,0,0,0,8.06,0l96-56a8,8,0,1,0-8.06-13.82ZM28,86a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,28,86Z"/>
  </svg>
);

const TagIcon = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
    <path d="M243.31,136,168,60.69A15.86,15.86,0,0,0,156.69,56H40A16,16,0,0,0,24,72V184a16,16,0,0,0,16,16H156.69A15.86,15.86,0,0,0,168,195.31L243.31,120A16,16,0,0,0,243.31,136ZM156.69,184H40V72H156.69l75.31,56ZM100,128a12,12,0,1,1-12-12A12,12,0,0,1,100,128Z"/>
  </svg>
);

const PathIcon = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
    <path d="M200,168a32.06,32.06,0,0,0-31,24H72a32,32,0,0,1,0-64h96a40,40,0,0,0,0-80H72.81A32,32,0,1,0,72,64h96a24,24,0,0,1,0,48H72a48,48,0,0,0,0,96h97a32,32,0,1,0,31-40ZM40,48A16,16,0,1,1,56,64,16,16,0,0,1,40,48Zm160,160a16,16,0,1,1,16-16A16,16,0,0,1,200,208Z"/>
  </svg>
);

const TargetIcon = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
    <path d="M232,120H215.63A88.13,88.13,0,0,0,136,40.37V24a8,8,0,0,0-16,0V40.37A88.13,88.13,0,0,0,40.37,120H24a8,8,0,0,0,0,16H40.37A88.13,88.13,0,0,0,120,215.63V232a8,8,0,0,0,16,0V215.63A88.13,88.13,0,0,0,215.63,136H232a8,8,0,0,0,0-16Zm-96,79.63V184a8,8,0,0,0-16,0v15.63A72.12,72.12,0,0,1,56.37,136H72a8,8,0,0,0,0-16H56.37A72.12,72.12,0,0,1,120,56.37V72a8,8,0,0,0,16,0V56.37A72.12,72.12,0,0,1,199.63,120H184a8,8,0,0,0,0,16h15.63A72.12,72.12,0,0,1,136,199.63ZM128,112a16,16,0,1,0,16,16A16,16,0,0,0,128,112Z"/>
  </svg>
);

const FitObjectsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
    <path d="M216,48H40A16,16,0,0,0,24,64V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V64A16,16,0,0,0,216,48Zm0,144H40V64H216V192Zm-32-80a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,112Zm0,32a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,144Z"/>
  </svg>
);

const FitZonesIcon = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
    <path d="M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.07,14.59,61.66,42.19,88.45a254.21,254.21,0,0,0,41.19,31.36,8,8,0,0,0,9.24,0,254.21,254.21,0,0,0,41.19-31.36C201.41,165.66,216,135.07,216,104A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z"/>
  </svg>
);

const ZoneFilterIcon = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
    <path d="M230.6,49.53A15.81,15.81,0,0,0,216,40H40A16,16,0,0,0,28.19,66.76l.08.09L96,139.17V216a16,16,0,0,0,24.87,13.32l32-21.34A16,16,0,0,0,160,194.66V139.17l67.74-72.32.08-.09A15.8,15.8,0,0,0,230.6,49.53ZM40,56H216l0,0L148.16,127.86a8,8,0,0,0-2.16,5.47v61.33l-32,21.34V133.33a8,8,0,0,0-2.16-5.47L44,56Z"/>
  </svg>
);

const ZoomInIcon = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
    <path d="M229.66,218.34l-50.06-50.06a88.21,88.21,0,1,0-11.32,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Zm104,0a8,8,0,0,1-8,8H120v16a8,8,0,0,1-16,0V120H88a8,8,0,0,1,0-16h16V88a8,8,0,0,1,16,0v16h16A8,8,0,0,1,144,112Z"/>
  </svg>
);

const ZoomOutIcon = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
    <path d="M229.66,218.34l-50.06-50.06a88.21,88.21,0,1,0-11.32,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Zm104,0a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h48A8,8,0,0,1,144,112Z"/>
  </svg>
);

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
          if (!active) e.currentTarget.style.background = '#FFFFFF';
          setPressed(false);
        }}
      >
        {icon}
        {hasIndicator && (
          <div style={{
            position: 'absolute',
            top: 4,
            right: 4,
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: '#36CFC9',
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
            width: 48,
            height: 48,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#FFFFFF',
            color: '#1867FF',
            cursor: 'pointer',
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
              position: 'absolute',
              top: 4,
              right: 4,
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#36CFC9',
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
        position: 'absolute',
        right: 16,
        top: 16,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}>
        <div style={groupStyle}>
          <ToolbarButton icon={<FullscreenIcon />} tooltip="Pantalla completa" testId="button-fullscreen" isOnly />
        </div>

        <div style={groupStyle}>
          <PopoverButton icon={<StackIcon />} tooltip="Capas" content={layersContent} testId="button-layers" isOnly />
        </div>

        <div style={groupStyle}>
          <PopoverButton icon={<TagIcon />} tooltip="Etiquetas" content={labelsContent} testId="button-labels" isFirst />
          <ToolbarButton icon={<PathIcon />} tooltip="Estela" active={showTrail} onClick={() => setShowTrail(!showTrail)} testId="button-trail" isLast />
        </div>

        <div style={groupStyle}>
          <PopoverButton icon={<ZoneFilterIcon />} tooltip="Filtrar zonas" content={<div style={{ padding: 8, fontSize: 13 }}>Filtro de zonas</div>} testId="button-filter-zones" isOnly />
        </div>
      </div>

      <div style={{
        position: 'absolute',
        right: 16,
        bottom: 16,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}>
        <div style={groupStyle}>
          <ToolbarButton icon={<TargetIcon />} tooltip="Seguir unidad" active={followUnit} onClick={() => setFollowUnit(!followUnit)} testId="button-follow-unit" isFirst />
          <ToolbarButton icon={<FitObjectsIcon />} tooltip="Centrar objetos" testId="button-fit-objects" />
          <ToolbarButton icon={<FitZonesIcon />} tooltip="Centrar zonas" testId="button-fit-zones" isLast />
        </div>

        <div style={groupStyle}>
          <ToolbarButton icon={<ZoomInIcon />} tooltip="Acercar" testId="button-zoom-in" isFirst />
          <ToolbarButton icon={<ZoomOutIcon />} tooltip="Alejar" testId="button-zoom-out" isLast />
        </div>
      </div>
    </>
  );
};

export default MapToolbar;
