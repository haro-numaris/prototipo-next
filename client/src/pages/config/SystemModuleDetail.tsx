import React, { useState, useEffect } from 'react';
import { Badge, Typography, Spin } from 'antd';
import { UnorderedListOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { ModulePageHeader } from '../../components/common/ModuleComponents';
import { ConfigCard } from '../../components/common/ConfigComponents';

const { Title, Text } = Typography;

interface SystemModuleConfig {
  id: string;
  moduleName: string;
  recordName: string;
  description: string;
  icon: string;
  apiEndpoint: string;
  listRoute: string;
}

const SYSTEM_MODULES: Record<string, SystemModuleConfig> = {
  sys_units: {
    id: 'sys_units',
    moduleName: 'Unidades',
    recordName: 'Unidad',
    description: 'Gestión de unidades de la flota, incluyendo vehículos y equipos.',
    icon: '🚛',
    apiEndpoint: '/api/units',
    listRoute: '/contenido/unidades',
  },
  sys_devices: {
    id: 'sys_devices',
    moduleName: 'Dispositivos',
    recordName: 'Dispositivo',
    description: 'Gestión de dispositivos GPS y sensores asociados a las unidades.',
    icon: '📡',
    apiEndpoint: '/api/devices',
    listRoute: '/contenido/dispositivos',
  },
  sys_zones: {
    id: 'sys_zones',
    moduleName: 'Zonas',
    recordName: 'Zona',
    description: 'Definición de zonas geográficas para monitoreo y alertas.',
    icon: '📍',
    apiEndpoint: '/api/zones',
    listRoute: '/contenido/zonas',
  },
};

const SystemModuleDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [recordCount, setRecordCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const config = id ? SYSTEM_MODULES[id] : null;

  useEffect(() => {
    if (!config) return;
    setLoading(true);
    fetch(config.apiEndpoint, { credentials: 'include' })
      .then(r => r.json())
      .then((data: any) => {
        if (Array.isArray(data)) {
          setRecordCount(data.length);
        } else if (data && typeof data.total === 'number') {
          setRecordCount(data.total);
        } else {
          setRecordCount(0);
        }
      })
      .catch(() => setRecordCount(0))
      .finally(() => setLoading(false));
  }, [config?.apiEndpoint]);

  if (!config) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Text>Módulo no encontrado</Text>
      </div>
    );
  }

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title={config.moduleName}
          backAction={() => navigate('/usuarios/modulos-personalizados')}
          primaryAction={{
            label: `Ver ${config.moduleName.toLowerCase()}`,
            onClick: () => navigate(config.listRoute),
            icon: <UnorderedListOutlined />
          }}
        />
      </div>

      <div style={{ padding: '0 24px 24px 24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <ConfigCard data-testid="card-module-info">
          <Title level={5} style={{ marginBottom: 16 }}>Información del módulo</Title>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
              <Spin />
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Nombre del módulo</Text>
                <div data-testid="text-module-name" style={{ fontWeight: 500 }}>{config.moduleName}</div>
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Nombre del registro</Text>
                <div data-testid="text-record-name" style={{ fontWeight: 500 }}>{config.recordName}</div>
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Descripción</Text>
                <div data-testid="text-description" style={{ color: '#3F3F3F' }}>{config.description}</div>
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Icono</Text>
                <div data-testid="text-icon">{config.icon}</div>
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Tipo</Text>
                <div data-testid="text-type" style={{ fontWeight: 500 }}>Sistema</div>
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Estado</Text>
                <div data-testid="text-status">
                  <Badge status="success" text="Activo" />
                </div>
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Registros</Text>
                <div data-testid="text-record-count" style={{ fontWeight: 500 }}>{recordCount ?? '-'}</div>
              </div>
            </div>
          )}
        </ConfigCard>
      </div>
    </div>
  );
};

export default SystemModuleDetail;
