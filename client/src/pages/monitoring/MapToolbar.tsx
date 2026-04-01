import React, { useState } from 'react';
import { Button, Tooltip, Popover, Switch } from 'antd';
import {
  Maximize2, Layers, Tags, Route, Filter,
  Crosshair, Move, ZoomIn, ZoomOut, Navigation,
} from 'lucide-react';
import { useMonitoringStore } from '../../lib/monitoringStore';

const MapToolbar: React.FC = () => {
  const {
    showVehicles, showEvents, showZones,
    setShowVehicles, setShowEvents, setShowZones,
    showEventLabels, showUnitLabels, showZoneLabels,
    setShowEventLabels, setShowUnitLabels, setShowZoneLabels,
    showTrail, setShowTrail, followUnit, setFollowUnit,
  } = useMonitoringStore();

  const [layersOpen, setLayersOpen] = useState(false);
  const [labelsOpen, setLabelsOpen] = useState(false);

  const layersContent = (
    <div style={{ width: 200 }}>
      <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 13 }}>Capas</div>
      {[
        { label: 'Vehículos', checked: showVehicles, onChange: setShowVehicles },
        { label: 'Eventos', checked: showEvents, onChange: setShowEvents },
        { label: 'Zonas', checked: showZones, onChange: setShowZones },
      ].map(item => (
        <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <span style={{ fontSize: 13 }}>{item.label}</span>
          <Switch size="small" checked={item.checked} onChange={item.onChange} />
        </div>
      ))}
    </div>
  );

  const labelsContent = (
    <div style={{ width: 200 }}>
      <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 13 }}>Etiquetas</div>
      {[
        { label: 'Eventos', checked: showEventLabels, onChange: setShowEventLabels },
        { label: 'Unidades', checked: showUnitLabels, onChange: setShowUnitLabels },
        { label: 'Zonas', checked: showZoneLabels, onChange: setShowZoneLabels },
      ].map(item => (
        <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <span style={{ fontSize: 13 }}>{item.label}</span>
          <Switch size="small" checked={item.checked} onChange={item.onChange} />
        </div>
      ))}
    </div>
  );

  const btnStyle: React.CSSProperties = {
    width: 36,
    height: 36,
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#fff',
    border: 'none',
    boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
    cursor: 'pointer',
    padding: 0,
  };

  const activeToggleStyle: React.CSSProperties = {
    ...btnStyle,
    background: '#1867FF',
    color: '#fff',
  };

  return (
    <>
      <div style={{
        position: 'absolute',
        right: 12,
        top: 12,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}>
        <Tooltip title="Pantalla completa" placement="left">
          <Button style={btnStyle} icon={<Maximize2 size={18} color="#374151" />} data-testid="button-fullscreen" />
        </Tooltip>

        <Popover content={layersContent} trigger="click" placement="left" open={layersOpen} onOpenChange={setLayersOpen}>
          <Tooltip title="Capas" placement="left">
            <Button
              style={layersOpen ? { ...btnStyle, boxShadow: 'inset 0 0 0 2px #1867FF' } : btnStyle}
              icon={<Layers size={18} color={layersOpen ? '#1867FF' : '#374151'} />}
              data-testid="button-layers"
            />
          </Tooltip>
        </Popover>

        <Popover content={labelsContent} trigger="click" placement="left" open={labelsOpen} onOpenChange={setLabelsOpen}>
          <Tooltip title="Etiquetas" placement="left">
            <Button
              style={labelsOpen ? { ...btnStyle, boxShadow: 'inset 0 0 0 2px #1867FF' } : btnStyle}
              icon={<Tags size={18} color={labelsOpen ? '#1867FF' : '#374151'} />}
              data-testid="button-labels"
            />
          </Tooltip>
        </Popover>

        <Tooltip title="Estela" placement="left">
          <Button
            style={showTrail ? activeToggleStyle : btnStyle}
            icon={<Route size={18} color={showTrail ? '#fff' : '#374151'} />}
            onClick={() => setShowTrail(!showTrail)}
            data-testid="button-trail"
          />
        </Tooltip>

        <Tooltip title="Filtrar zonas" placement="left">
          <Button style={btnStyle} icon={<Filter size={18} color="#374151" />} data-testid="button-filter-zones" />
        </Tooltip>
      </div>

      <div style={{
        position: 'absolute',
        right: 12,
        bottom: 24,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}>
        <Tooltip title="Seguir unidad" placement="left">
          <Button
            style={followUnit ? activeToggleStyle : btnStyle}
            icon={<Navigation size={18} color={followUnit ? '#fff' : '#374151'} />}
            onClick={() => setFollowUnit(!followUnit)}
            data-testid="button-follow-unit"
          />
        </Tooltip>

        <Tooltip title="Centrar objetos" placement="left">
          <Button style={btnStyle} icon={<Move size={18} color="#374151" />} data-testid="button-fit-objects" />
        </Tooltip>

        <Tooltip title="Centrar zonas" placement="left">
          <Button style={btnStyle} icon={<Crosshair size={18} color="#374151" />} data-testid="button-fit-zones" />
        </Tooltip>

        <Tooltip title="Acercar" placement="left">
          <Button style={btnStyle} icon={<ZoomIn size={18} color="#374151" />} data-testid="button-zoom-in" />
        </Tooltip>

        <Tooltip title="Alejar" placement="left">
          <Button style={btnStyle} icon={<ZoomOut size={18} color="#374151" />} data-testid="button-zoom-out" />
        </Tooltip>
      </div>
    </>
  );
};

export default MapToolbar;
