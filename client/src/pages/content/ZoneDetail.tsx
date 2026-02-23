import React, { useState, useEffect } from 'react';
import { Typography, Button, Tabs, Dropdown, Modal, message, Spin } from 'antd';
import { ArrowLeftOutlined, MoreOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Circle, Marker, useMap } from 'react-leaflet';
import { AutoRelatedLists } from '../../components/common/RelatedListSection';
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

interface APIZone {
  id: string;
  name: string;
  description: string | null;
  coordinates: any;
  zoneType: string;
  radius: number | null;
  centerLat: string | null;
  centerLng: string | null;
  createdBy: string;
  modifiedBy: string;
  createdAt: string;
  updatedAt: string;
}

const formatDate = (dateString: string | null): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  const day = date.getDate();
  const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${day} ${month} ${year}, ${hours}:${minutes}`;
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
  const [zone, setZone] = useState<ZoneData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchZone = async () => {
      try {
        const response = await fetch(`/api/zones/${id}`);
        if (response.ok) {
          const data: APIZone = await response.json();
          const zoneData: ZoneData = {
            id: data.id,
            name: data.name,
            description: data.description || '-',
            icon: '📍',
            createdBy: data.createdBy,
            createdAt: formatDate(data.createdAt),
            modifiedBy: data.modifiedBy,
            modifiedAt: formatDate(data.updatedAt),
            lat: data.centerLat ? parseFloat(data.centerLat) : 20.6736,
            lng: data.centerLng ? parseFloat(data.centerLng) : -103.3444,
            radius: data.radius || 300,
          };
          setZone(zoneData);
        } else {
          navigate('/contenido/zonas');
        }
      } catch (error) {
        console.error('Error fetching zone:', error);
        navigate('/contenido/zonas');
      } finally {
        setLoading(false);
      }
    };
    fetchZone();
  }, [id, navigate]);

  const handleBack = () => {
    navigate('/contenido/zonas');
  };

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key === 'delete' && zone) {
      Modal.confirm({
        title: '¿Eliminar zona?',
        content: `Se eliminará permanentemente "${zone.name}". Esta acción no se puede deshacer.`,
        okText: 'Eliminar',
        okButtonProps: { danger: true },
        cancelText: 'Cancelar',
        onOk: async () => {
          try {
            const response = await fetch(`/api/zones/${id}`, {
              method: 'DELETE',
            });
            if (response.ok) {
              message.success('Zona eliminada');
              navigate('/contenido/zonas');
            } else {
              message.error('Error al eliminar la zona');
            }
          } catch (error) {
            message.error('Error al eliminar la zona');
          }
        }
      });
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!zone) {
    return null;
  }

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
          <Button type="primary">Asignar etiqueta</Button>
        </div>
        <div style={{ padding: '40px', textAlign: 'center', background: '#fafafa', borderRadius: 8, border: '1px dashed #d9d9d9' }}>
          <Text style={{ color: '#8c8c8c' }}>No hay etiquetas asignadas</Text>
        </div>
      </div>
    </div>
  );

  const renderMapTab = () => (
    <div style={{ padding: 24, height: 'calc(100% - 48px)' }}>
      <div style={{ height: '100%', minHeight: 400, borderRadius: 8, overflow: 'hidden', border: '1px solid #f0f0f0' }}>
        <MapContainer
          center={[zone.lat, zone.lng]}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <Circle
            center={[zone.lat, zone.lng]}
            radius={zone.radius}
            pathOptions={{
              color: '#1867FF',
              fillColor: '#1867FF',
              fillOpacity: 0.2,
              weight: 2,
            }}
          />
          <Marker position={[zone.lat, zone.lng]} icon={centerIcon} />
          <MapFitBounds center={[zone.lat, zone.lng]} radius={zone.radius} />
        </MapContainer>
      </div>
    </div>
  );

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button 
            icon={<ArrowLeftOutlined />} 
            type="text" 
            onClick={handleBack}
            data-testid="button-back"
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
                { key: 'delete', label: 'Eliminar zona', icon: <DeleteOutlined />, danger: true },
              ],
              onClick: handleMenuClick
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
        {activeTab === 'general' && (
          <>
            {renderGeneralTab()}
            <div style={{ padding: '0 24px 24px' }}>
              <AutoRelatedLists targetModuleId="sys_zones" currentRecordId={id || '1'} />
            </div>
          </>
        )}
        {activeTab === 'map' && renderMapTab()}
      </div>
    </div>
  );
};

export default ZoneDetail;
