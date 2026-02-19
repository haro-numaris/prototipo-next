import React, { useState, useEffect } from 'react';
import { Badge, Typography, Spin, Button, Empty, Table, Tabs, Tag, Space } from 'antd';
import { ArrowLeftOutlined, UnorderedListOutlined, InfoCircleOutlined, PlusOutlined, MoreOutlined } from '@ant-design/icons';
import '../../styles/moduleTable.css';
import { useNavigate, useParams } from 'react-router-dom';

const { Title, Text } = Typography;

const sectionCardStyle: React.CSSProperties = {
  border: '1px solid #E4E7EC',
  borderRadius: 16,
  overflow: 'hidden',
  marginBottom: 24,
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

interface SystemField {
  key: string;
  label: string;
  type: string;
  isActive: boolean;
  usedInForms: boolean;
}

const FIELD_TYPE_LABELS: Record<string, string> = {
  text: 'Texto', textarea: 'Área de texto', number: 'Número', date: 'Fecha', datetime: 'Fecha y hora',
  checkbox: 'Casilla', select: 'Selección', radio: 'Radio', multiselect: 'Multiselección',
  email: 'Email', phone: 'Teléfono', url: 'URL', currency: 'Moneda', measure: 'Medida',
  distance: 'Distancia', percentage: 'Porcentaje', tags: 'Etiquetas',
};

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

const SYSTEM_MODULE_FIELDS: Record<string, SystemField[]> = {
  sys_units: [
    { key: 'name', label: 'Nombre', type: 'text', isActive: true, usedInForms: true },
    { key: 'description', label: 'Descripción', type: 'textarea', isActive: true, usedInForms: true },
    { key: 'type', label: 'Tipo', type: 'select', isActive: true, usedInForms: true },
    { key: 'plates', label: 'Placas', type: 'text', isActive: true, usedInForms: true },
    { key: 'vin', label: 'VIN', type: 'text', isActive: true, usedInForms: true },
    { key: 'deviceId', label: 'Dispositivo', type: 'text', isActive: true, usedInForms: true },
    { key: 'tags', label: 'Etiquetas', type: 'tags', isActive: true, usedInForms: true },
  ],
  sys_devices: [
    { key: 'name', label: 'Nombre', type: 'text', isActive: true, usedInForms: true },
    { key: 'description', label: 'Descripción', type: 'textarea', isActive: true, usedInForms: true },
    { key: 'type', label: 'Tipo', type: 'select', isActive: true, usedInForms: true },
    { key: 'serial', label: 'Serial', type: 'text', isActive: true, usedInForms: true },
    { key: 'unitId', label: 'Unidad asociada', type: 'text', isActive: true, usedInForms: true },
    { key: 'tags', label: 'Etiquetas', type: 'tags', isActive: true, usedInForms: true },
  ],
  sys_zones: [
    { key: 'name', label: 'Nombre', type: 'text', isActive: true, usedInForms: true },
    { key: 'description', label: 'Descripción', type: 'textarea', isActive: true, usedInForms: true },
    { key: 'zoneType', label: 'Tipo de zona', type: 'select', isActive: true, usedInForms: true },
    { key: 'coordinates', label: 'Coordenadas', type: 'text', isActive: true, usedInForms: true },
    { key: 'radius', label: 'Radio', type: 'number', isActive: true, usedInForms: true },
    { key: 'tags', label: 'Etiquetas', type: 'tags', isActive: true, usedInForms: true },
  ],
};

const SystemModuleDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('plantillas');

  const config = id ? SYSTEM_MODULES[id] : null;
  const systemFields = id ? SYSTEM_MODULE_FIELDS[id] || [] : [];

  useEffect(() => {
    if (!config) return;
    setLoading(true);
    fetch(config.apiEndpoint, { credentials: 'include' })
      .then(() => {})
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [config?.apiEndpoint]);

  if (!config) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Text>Módulo no encontrado</Text>
      </div>
    );
  }

  const fieldColumns = [
    {
      title: 'Nombre del campo',
      dataIndex: 'label',
      key: 'label',
      render: (label: string) => (
        <Text style={{ fontWeight: 500, color: '#1D2939' }}>{label}</Text>
      ),
    },
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
      width: 140,
      render: (type: string) => (
        <Tag style={{ borderRadius: 4, fontSize: 12, margin: 0 }}>{FIELD_TYPE_LABELS[type] || type}</Tag>
      ),
    },
    {
      title: 'Existe en el módulo',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 150,
      render: (isActive: boolean) => (
        <Badge status={isActive ? 'success' : 'default'} text={isActive ? 'Sí' : 'No'} />
      ),
    },
    {
      title: 'Usado en formularios',
      dataIndex: 'usedInForms',
      key: 'usedInForms',
      width: 170,
      render: (used: boolean) => (
        <Badge status={used ? 'success' : 'default'} text={used ? 'Sí' : 'No'} />
      ),
    },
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
          <div style={{ padding: '20px 24px' }}>
            <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Información general</Text>
          </div>
          <div style={{ padding: '0 24px 24px' }}>
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
                <Spin data-testid="loading-spinner" />
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px 24px', marginBottom: 16 }}>
                  <div>
                    <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre del módulo</Text>
                    <Text data-testid="text-module-name" style={{ fontWeight: 500 }}>{config.moduleName}</Text>
                  </div>
                  <div>
                    <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre del registro</Text>
                    <Text data-testid="text-record-name" style={{ fontWeight: 500 }}>{config.recordName}</Text>
                  </div>
                  <div>
                    <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Estado</Text>
                    <div data-testid="text-status">
                      <Badge status="success" text="Activo" />
                    </div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
                  <div>
                    <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 2 }}>Creado por:</Text>
                    <Text data-testid="text-created-by" style={{ fontWeight: 500 }}>Sistema</Text>
                  </div>
                  <div>
                    <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 2 }}>Modificado por:</Text>
                    <Text data-testid="text-modified-by" style={{ fontWeight: 500 }}>-</Text>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          data-testid="tabs-module-detail"
          items={[
            {
              key: 'plantillas',
              label: 'Plantillas',
              children: (
                <div style={sectionCardStyle}>
                  <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Plantillas</Text>
                    <Button
                      icon={<PlusOutlined />}
                      size="small"
                      style={{ borderColor: '#2f54eb', color: '#2f54eb' }}
                      onClick={() => navigate(`/usuarios/modulos-personalizados/${id}/plantillas/new`)}
                      data-testid="button-new-template"
                    >
                      Nueva plantilla
                    </Button>
                  </div>
                  <div style={{ padding: '0 24px 24px' }}>
                    <Table
                      className="module-table"
                      columns={[
                        {
                          title: 'Nombre',
                          dataIndex: 'name',
                          key: 'name',
                          render: (text: string) => (
                            <Text style={{ color: '#1867FF', fontWeight: 500 }}>{text}</Text>
                          ),
                        },
                        {
                          title: 'Estado',
                          dataIndex: 'status',
                          key: 'status',
                          width: 120,
                          render: (active: boolean) => (
                            <Badge status={active ? 'success' : 'default'} text={active ? 'Activa' : 'Inactiva'} />
                          ),
                        },
                        {
                          title: 'Creado por',
                          dataIndex: 'createdBy',
                          key: 'createdBy',
                          width: 140,
                        },
                        {
                          title: 'Fecha creación',
                          dataIndex: 'createdAt',
                          key: 'createdAt',
                          width: 140,
                        },
                        {
                          title: '',
                          key: 'actions',
                          width: 48,
                          render: () => (
                            <MoreOutlined style={{ color: '#8c8c8c', cursor: 'pointer' }} />
                          ),
                        },
                      ]}
                      dataSource={[
                        { key: 'default', name: 'Predeterminada', status: true, type: 'Sistema', createdBy: 'Sistema', createdAt: '-' },
                      ]}
                      rowKey="key"
                      pagination={false}
                      size="middle"
                    />
                  </div>
                </div>
              ),
            },
            {
              key: 'etiquetas',
              label: 'Etiquetas',
              children: (
                <div style={sectionCardStyle}>
                  <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Etiquetas</Text>
                  </div>
                  <div style={{ padding: '0 24px 24px' }}>
                    <div style={{ textAlign: 'center', padding: '32px 0' }} data-testid="text-system-tags-info">
                      <div style={{ color: '#98A2B3', fontSize: 14 }}>Las etiquetas de los módulos del sistema se gestionan directamente en cada registro</div>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'campos',
              label: 'Campos',
              children: (
                <div style={sectionCardStyle}>
                  <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Campos del módulo</Text>
                  </div>
                  <div style={{ padding: '0 24px 24px' }}>
                    <Table
                      className="module-table"
                      columns={fieldColumns}
                      dataSource={systemFields}
                      rowKey="key"
                      pagination={false}
                      size="middle"
                      locale={{
                        emptyText: <Empty description="No hay campos definidos" data-testid="text-empty-fields" />,
                      }}
                    />
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};

export default SystemModuleDetail;
