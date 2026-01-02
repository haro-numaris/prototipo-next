import React, { useState } from 'react';
import { 
  Form, Input, Button, ColorPicker, Card, Select, 
  Collapse, Typography, Space, Row, Col, Tag, ConfigProvider, theme,
  Divider, Badge, Avatar, message
} from 'antd';
import { 
  SaveOutlined, EnvironmentOutlined, 
  CarOutlined, UserOutlined, FileTextOutlined, SearchOutlined,
  CheckCircleFilled, GlobalOutlined, StopOutlined, PlusOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ModuleFormPage } from '../../components/common/ModuleComponents';

const { Title, Text } = Typography;
const { TextArea } = Input;

const MODULE_OPTIONS = [
  { label: 'Unidades', value: 'units', icon: <CarOutlined /> },
  { label: 'Reglas', value: 'rules', icon: <FileTextOutlined /> },
  { label: 'Zonas', value: 'zones', icon: <EnvironmentOutlined /> },
  { label: 'Usuarios', value: 'users', icon: <UserOutlined /> },
];

const MOCK_TAGS = ['Zona Norte', 'Zona Sur', 'Flota Premium', 'Ventas', 'Logística', 'Mantenimiento'];

const MOCK_RECORDS = {
  units: [
    { label: 'Unidad 001 - Toyota Hilux', value: 'u1' },
    { label: 'Unidad 002 - Nissan Frontier', value: 'u2' },
    { label: 'Unidad 003 - Ford Ranger', value: 'u3' },
  ],
  zones: [
    { label: 'Geocerca Principal', value: 'z1' },
    { label: 'Almacén Central', value: 'z2' },
  ],
};

const ScopeFormPage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [strategy, setStrategy] = useState<'inclusive' | 'exclusive'>('inclusive');
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [directLinkModule, setDirectLinkModule] = useState<string | null>(null);

  const handleSubmit = () => {
    form.validateFields().then(values => {
      console.log('Scope Values:', { ...values, strategy });
      message.success('Alcance guardado correctamente');
      navigate('/usuarios/alcance');
    });
  };

  const StrategyCard = ({ type, title, description, icon }: any) => {
    const isSelected = strategy === type;
    return (
      <Card 
        hoverable 
        onClick={() => setStrategy(type)}
        style={{ 
          borderColor: isSelected ? '#1890ff' : '#d9d9d9',
          backgroundColor: isSelected ? '#e6f7ff' : '#fff',
          cursor: 'pointer',
          transition: 'all 0.3s'
        }}
        bodyStyle={{ padding: 16 }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ 
            fontSize: 24, 
            color: isSelected ? '#1890ff' : '#8c8c8c' 
          }}>
            {icon}
          </div>
          <div>
            <Text strong style={{ color: isSelected ? '#1890ff' : '#333', display: 'block' }}>
              {title} {isSelected && <CheckCircleFilled />}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>{description}</Text>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <ModuleFormPage
      title="Crear Alcance de Visibilidad"
      onCancel={() => navigate('/usuarios/alcance')}
      onSave={handleSubmit}
      saveLabel="Guardar Alcance"
    >
      <Form form={form} layout="vertical" initialValues={{ color: '#1890ff' }}>
        {/* 1. Identidad del Alcance */}
        <div style={{ marginBottom: 32 }}>
          <Title level={5} style={{ marginBottom: 16 }}>Identidad</Title>
          <Row gutter={24}>
            <Col span={18}>
              <Form.Item 
                name="name" 
                label="Nombre del Alcance" 
                rules={[{ required: true, message: 'El nombre es requerido' }]}
              >
                <Input placeholder="Ej. Acceso Regional Norte" size="large" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="color" label="Color">
                <ColorPicker showText />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="Nota de Referencia">
            <TextArea rows={2} placeholder="Descripción opcional para contexto interno..." />
          </Form.Item>
        </div>

        <Divider />

        {/* 2. Estrategia de Vínculo */}
        <div style={{ marginBottom: 32 }}>
          <Title level={5} style={{ marginBottom: 16 }}>Estrategia de Acceso</Title>
          <Row gutter={16}>
            <Col span={12}>
              <StrategyCard 
                type="inclusive"
                title="Vincular todo excepto seleccionados"
                description="El usuario mantiene su acceso global, pero se restringen módulos o etiquetas específicas."
                icon={<GlobalOutlined />}
              />
            </Col>
            <Col span={12}>
              <StrategyCard 
                type="exclusive"
                title="Vincular solo seleccionados"
                description="El usuario pierde el acceso global y solo ve lo que se defina explícitamente."
                icon={<StopOutlined />}
              />
            </Col>
          </Row>
        </div>

        <Divider />

        {/* 3. Vínculos por Etiquetas */}
        <div style={{ marginBottom: 32 }}>
          <Title level={5} style={{ marginBottom: 16 }}>Vínculos por Módulo (Etiquetas)</Title>
          <Form.Item label="Seleccionar módulos a vincular">
            <Select
              mode="multiple"
              placeholder="Seleccione módulos..."
              options={MODULE_OPTIONS}
              onChange={setSelectedModules}
              style={{ width: '100%' }}
            />
          </Form.Item>

          {selectedModules.map(modKey => {
            const moduleInfo = MODULE_OPTIONS.find(m => m.value === modKey);
            return (
              <Card 
                key={modKey} 
                size="small" 
                style={{ marginBottom: 12, background: '#fafafa', borderColor: '#f0f0f0' }}
              >
                <Row align="middle" gutter={16}>
                  <Col span={8}>
                    <Space>
                      <Avatar icon={moduleInfo?.icon} style={{ backgroundColor: '#f0f0f0', color: '#666' }} />
                      <Text>{moduleInfo?.label}</Text>
                    </Space>
                  </Col>
                  <Col span={16}>
                    <Form.Item 
                      name={['tags', modKey]} 
                      style={{ marginBottom: 0 }}
                    >
                      <Select 
                        mode="tags" 
                        placeholder={`Etiquetas para ${moduleInfo?.label}`}
                        options={MOCK_TAGS.map(t => ({ label: t, value: t }))}
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Card>
            );
          })}
        </div>

        {/* 4. Vínculos Directos */}
        <div style={{ marginBottom: 32 }}>
          <Collapse 
            ghost 
            expandIconPosition="end"
            items={[{
              key: '1',
              label: <Space><PlusOutlined /> Asignación Directa de Registros</Space>,
              children: (
                <Card style={{ background: '#fafafa', borderColor: '#f0f0f0' }} size="small">
                  <Row gutter={16} style={{ marginBottom: 16 }}>
                    <Col span={8}>
                      <Select 
                        placeholder="Tipo de registro" 
                        style={{ width: '100%' }}
                        options={MODULE_OPTIONS}
                        onChange={setDirectLinkModule}
                      />
                    </Col>
                    <Col span={16}>
                      <Select 
                        showSearch
                        placeholder={directLinkModule ? `Buscar en ${MODULE_OPTIONS.find(m => m.value === directLinkModule)?.label}...` : "Seleccione un tipo primero"}
                        style={{ width: '100%' }}
                        disabled={!directLinkModule}
                        suffixIcon={<SearchOutlined />}
                        options={directLinkModule && (MOCK_RECORDS as any)[directLinkModule] ? (MOCK_RECORDS as any)[directLinkModule] : []}
                      />
                    </Col>
                  </Row>
                  
                  <div style={{ minHeight: 40, padding: 8, background: '#fff', borderRadius: 4, border: '1px solid #f0f0f0' }}>
                    <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>Registros seleccionados:</Text>
                    <Space size={[0, 8]} wrap>
                      <Tag closable color="blue">Unidad 001</Tag>
                      <Tag closable color="blue">Geocerca Principal</Tag>
                    </Space>
                  </div>
                </Card>
              )
            }]}
          />
        </div>
      </Form>
      
      {/* 5. Panel de Impacto (Footer) */}
      <div style={{ 
        background: '#f6ffed', 
        padding: 16, 
        borderRadius: 8,
        border: '1px solid #b7eb8f',
        marginTop: 24
      }}>
        <Title level={5} style={{ fontSize: 14, margin: 0, marginBottom: 8 }}>Resumen de Alcance</Title>
        {strategy === 'inclusive' && selectedModules.length === 0 ? (
          <Text type="success" strong><GlobalOutlined /> Alcance: Global (El usuario hereda acceso a toda la organización)</Text>
        ) : (
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text type="secondary">Unidades visibles:</Text>
              <Text strong>12 de 50</Text>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text type="secondary">Zonas visibles:</Text>
              <Text strong>5 de 20</Text>
            </div>
          </Space>
        )}
      </div>
    </ModuleFormPage>
  );
};

export default ScopeFormPage;
