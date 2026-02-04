import React, { useState, useEffect } from 'react';
import { Typography, Button, Tabs, Dropdown } from 'antd';
import { ArrowLeftOutlined, MoreOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Circle, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const { Title, Text } = Typography;

const centerIcon = L.divIcon({
  className: 'zone-center-marker',
  html: '<div style="width: 12px; height: 12px; background: #1867FF; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

interface ZoneData {
  id: string;
  name: string;
  description: string;
  icon: string;
  createdBy: string;
  createdAt: string;
  modifiedBy: string;
  modifiedAt: string;
  lat: number;
  lng: number;
  radius: number;
}

const mockZone: ZoneData = {
  id: '1',
  name: 'test',
  description: '-',
  icon: '📍',
  createdBy: 'hector.almeida@easytrack.mx',
  createdAt: '3 Febrero 2026, 09:23',
  modifiedBy: 'hector.almeida@easytrack.mx',
  modifiedAt: '3 Febrero 2026, 09:23',
  lat: 20.6736,
  lng: -103.3444,
  radius: 300,
};

const MapFitBounds: React.FC<{ center: [number, number]; radius: number }> = ({ center, radius }) => {
  const map = useMap();
  
  useEffect(() => {
    const bounds = L.latLng(center[0], center[1]).toBounds(radius * 2.5);
    map.fitBounds(bounds);
  }, [map, center, radius]);
  
  return null;
};

const ZoneDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('general');
  
  const zone = mockZone;

  const handleBack = () => {
    navigate('/contenido/zonas');
  };

  const renderGeneralTab = () => (
    <div style={{ padding: 24 }}>
      <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24, marginBottom: 24 }}>
        <Title level={5} style={{ margin: '0 0 20px 0', fontWeight: 600 }}>Información general</Title>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div>
            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', fontWeight: 500 }}>Nombre:</Text>
            <Text>{zone.name}</Text>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', fontWeight: 500 }}>Ícono:</Text>
            <Text style={{ fontSize: 20 }}>📍</Text>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', fontWeight: 500 }}>Descripción:</Text>
            <Text>{zone.description}</Text>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', fontWeight: 500 }}>Creado por:</Text>
            <a style={{ color: '#1867FF' }}>{zone.createdBy}</a>
            <Text style={{ color: '#8c8c8c', marginLeft: 8 }}>{zone.createdAt}</Text>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', fontWeight: 500 }}>Modificado por:</Text>
            <a style={{ color: '#1867FF' }}>{zone.modifiedBy}</a>
            <Text style={{ color: '#8c8c8c', marginLeft: 8 }}>{zone.modifiedAt}</Text>
          </div>
        </div>
      </div>
      
      <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Title level={5} style={{ margin: 0, fontWeight: 600 }}>Etiquetas</Title>
          <Button type="text" style={{ color: '#1867FF' }}>+ Crear</Button>
        </div>
        <div style={{ color: '#8c8c8c', padding: '12px 0' }}>
          <Text style={{ color: '#bfbfbf' }}>Asignar etiquetas</Text>
          <Text style={{ float: 'right', color: '#bfbfbf' }}>0 / 10</Text>
        </div>
      </div>
    </div>
  );

  const renderMapTab = () => {
    const center: [number, number] = [zone.lat, zone.lng];
    
    return (
      <div style={{ padding: 24, height: 'calc(100vh - 220px)' }}>
        <div style={{ 
          width: '100%', 
          height: '100%', 
          borderRadius: 8,
          overflow: 'hidden',
          position: 'relative'
        }}>
          <MapContainer
            center={center}
            zoom={15}
            style={{ height: '100%', width: '100%' }}
            zoomControl={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Circle
              center={center}
              radius={zone.radius}
              pathOptions={{
                color: '#1867FF',
                fillColor: '#1867FF',
                fillOpacity: 0.3,
                weight: 2,
              }}
            />
            <Marker position={center} icon={centerIcon} />
            <MapFitBounds center={center} radius={zone.radius} />
          </MapContainer>
          <div style={{
            position: 'absolute',
            bottom: 16,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(255,255,255,0.9)',
            padding: '6px 12px',
            borderRadius: 4,
            zIndex: 1000,
          }}>
            <Text style={{ color: '#8c8c8c' }}>
              Mapa de zona (Radio: {zone.radius}m)
            </Text>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={handleBack}
            data-testid="button-back"
            style={{ borderRadius: 8 }}
          />
          <Title level={4} style={{ margin: 0 }}>{zone.name}</Title>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button onClick={() => navigate(`/contenido/zonas/${id}/editar`)} data-testid="button-edit">
            Editar
          </Button>
          <Dropdown
            menu={{
              items: [
                { key: 'delete', label: 'Eliminar zona', danger: true },
              ]
            }}
            trigger={['click']}
          >
            <Button icon={<MoreOutlined />} data-testid="button-more-options" />
          </Dropdown>
        </div>
      </div>
      
      <div style={{ padding: '0 24px' }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            { key: 'general', label: 'Información general' },
            { key: 'map', label: 'Mapa' },
          ]}
        />
      </div>
      
      <div style={{ flex: 1, overflow: 'auto' }}>
        {activeTab === 'general' && renderGeneralTab()}
        {activeTab === 'map' && renderMapTab()}
      </div>
    </div>
  );
};

export default ZoneDetail;
