import React, { useState, useEffect } from 'react';
import { Badge, Typography, Spin, Button } from 'antd';
import { ArrowLeftOutlined, UnorderedListOutlined, InfoCircleOutlined, SettingOutlined } from '@ant-design/icons';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

const { Title, Text } = Typography;

const sectionCardStyle: React.CSSProperties = {
  border: '1px solid #E4E7EC',
  borderRadius: 16,
  overflow: 'hidden',
  marginBottom: 24,
};

const innerCardStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #f0f0f0',
  borderRadius: 8,
  padding: 20,
  marginBottom: 12,
};

const sectionHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  marginBottom: 16,
};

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
  const [expandedPanels, setExpandedPanels] = useState<string[]>([]);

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

  const allPanelKeys = ['info', 'stats'];
  const allExpanded = expandedPanels.length === allPanelKeys.length;

  const toggleAllPanels = () => {
    if (allExpanded) {
      setExpandedPanels([]);
    } else {
      setExpandedPanels([...allPanelKeys]);
    }
  };

  const togglePanel = (key: string) => {
    setExpandedPanels(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const renderInfoContent = () => (
    <div style={{ padding: 24 }}>
      <div style={{ ...innerCardStyle, marginBottom: 0 }}>
        <div style={sectionHeaderStyle}>
          <InfoCircleOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Datos del módulo</Text>
        </div>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
            <Spin data-testid="loading-spinner" />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
            <div>
              <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre del módulo</Text>
              <Text data-testid="text-module-name" style={{ fontWeight: 500 }}>{config.moduleName}</Text>
            </div>
            <div>
              <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre del registro</Text>
              <Text data-testid="text-record-name" style={{ fontWeight: 500 }}>{config.recordName}</Text>
            </div>
            <div>
              <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Descripción</Text>
              <Text data-testid="text-description" style={{ color: '#3F3F3F' }}>{config.description}</Text>
            </div>
            <div>
              <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Icono</Text>
              <Text data-testid="text-icon">{config.icon}</Text>
            </div>
            <div>
              <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Tipo</Text>
              <Text data-testid="text-type" style={{ fontWeight: 500 }}>Sistema</Text>
            </div>
            <div>
              <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Estado</Text>
              <div data-testid="text-status">
                <Badge status="success" text="Activo" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderStatsContent = () => (
    <div style={{ padding: 24 }}>
      <div style={{ ...innerCardStyle, marginBottom: 0 }}>
        <div style={sectionHeaderStyle}>
          <SettingOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Estadísticas</Text>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
          <div>
            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Total de registros</Text>
            <Text data-testid="text-record-count" style={{ fontWeight: 500, fontSize: 20 }}>
              {loading ? '-' : recordCount ?? '-'}
            </Text>
          </div>
        </div>
      </div>
    </div>
  );

  const accordionSections = [
    { key: 'info', label: 'Información del módulo', content: renderInfoContent },
    { key: 'stats', label: 'Estadísticas', content: renderStatsContent },
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{
        background: '#fff',
        padding: '16px 24px',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/usuarios/modulos-personalizados')}
            style={{ borderRadius: 8 }}
            data-testid="button-back"
          />
          <Title level={4} style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>
            {config.moduleName}
          </Title>
        </div>
        <Button
          onClick={() => navigate(config.listRoute)}
          icon={<UnorderedListOutlined />}
          data-testid="button-view-records"
        >
          Ver {config.moduleName.toLowerCase()}
        </Button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24, background: '#fff' }}>
        <div style={sectionCardStyle}>
          <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Información general</Text>
            <Button
              type="link"
              onClick={toggleAllPanels}
              style={{ color: '#1867FF', padding: 0, height: 'auto', display: 'flex', alignItems: 'center', gap: 4 }}
              data-testid="button-toggle-all"
            >
              {allExpanded ? 'Cerrar todo' : 'Abrir todo'}
              {allExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </Button>
          </div>

          <div style={{ padding: '0 24px 24px' }}>
            {accordionSections.map((section) => {
              const isExpanded = expandedPanels.includes(section.key);
              return (
                <div key={section.key} style={{ marginBottom: 12 }}>
                  <div
                    onClick={() => togglePanel(section.key)}
                    style={{
                      background: '#F5F5F5',
                      borderRadius: 12,
                      padding: '14px 20px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      transition: 'background 0.2s',
                    }}
                    data-testid={`panel-header-${section.key}`}
                  >
                    <Text strong style={{ fontSize: 14, color: '#1D2939' }}>{section.label}</Text>
                    {isExpanded ? <ChevronUp size={16} color="#667085" /> : <ChevronDown size={16} color="#667085" />}
                  </div>
                  {isExpanded && (
                    <div style={{ background: '#fff', borderRadius: '0 0 12px 12px' }} data-testid={`panel-content-${section.key}`}>
                      {section.content()}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemModuleDetail;
