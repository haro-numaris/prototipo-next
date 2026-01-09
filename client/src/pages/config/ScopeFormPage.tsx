import React, { useState, useMemo } from 'react';
import { 
  Form, Input, Button, ColorPicker, Card, Select, 
  Collapse, Typography, Space, Row, Col, Tag, ConfigProvider, theme,
  Divider, Badge, Avatar, message
} from 'antd';
import { 
  SaveOutlined, EnvironmentOutlined, 
  CarOutlined, UserOutlined, FileTextOutlined, SearchOutlined,
  CheckCircleFilled, GlobalOutlined, StopOutlined, PlusOutlined,
  DeleteOutlined, ClearOutlined, AlertOutlined, DesktopOutlined,
  BellOutlined, BarChartOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ModuleFormPage } from '../../components/common/ModuleComponents';

const { Title, Text } = Typography;
const { TextArea } = Input;

const MODULE_OPTIONS = [
  { label: 'Unidades', value: 'units', icon: <CarOutlined /> },
  { label: 'Zonas', value: 'zones', icon: <EnvironmentOutlined /> },
  { label: 'Reglas', value: 'rules', icon: <FileTextOutlined /> },
  { label: 'Eventos', value: 'events', icon: <BellOutlined /> },
  { label: 'Monitoreo', value: 'monitoring', icon: <DesktopOutlined /> },
  { label: 'Reportes', value: 'reports', icon: <BarChartOutlined /> },
  { label: 'Dispositivos', value: 'devices', icon: <AlertOutlined /> },
  { label: 'Usuarios', value: 'users', icon: <UserOutlined /> },
];

const MOCK_TAGS = ['Zona Norte', 'Flota Premium', 'Walmart', 'CDMX', 'Monterrey'];

const MOCK_RECORDS: { [key: string]: { label: string; value: string }[] } = {
  units: [
    { label: 'Camión 001', value: 'camion-001' },
    { label: 'Camión 014', value: 'camion-014' },
    { label: 'Van 22', value: 'van-22' },
  ],
  zones: [
    { label: 'Geocerca Patio', value: 'geocerca-patio' },
    { label: 'Zona Centro', value: 'zona-centro' },
  ],
  rules: [
    { label: 'Exceso de velocidad', value: 'exceso-velocidad' },
    { label: 'Entrada a zona', value: 'entrada-zona' },
  ],
  devices: [
    { label: 'GPS-001', value: 'gps-001' },
    { label: 'GPS-014', value: 'gps-014' },
  ],
  events: [],
  monitoring: [],
  reports: [],
  users: [],
};

interface ModuleRestriction {
  tags: string[];
  records: string[];
}

const ScopeFormPage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [strategy, setStrategy] = useState<'inclusion' | 'exclusion'>('inclusion');
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [directLinkModule, setDirectLinkModule] = useState<string | null>(null);
  
  const [restrictionsByModule, setRestrictionsByModule] = useState<{ [key: string]: ModuleRestriction }>({});

  const handleModuleSelect = (modules: string[]) => {
    setSelectedModules(modules);
    const newRestrictions = { ...restrictionsByModule };
    modules.forEach(m => {
      if (!newRestrictions[m]) {
        newRestrictions[m] = { tags: [], records: [] };
      }
    });
    Object.keys(newRestrictions).forEach(key => {
      if (!modules.includes(key)) {
        delete newRestrictions[key];
      }
    });
    setRestrictionsByModule(newRestrictions);
  };

  const updateModuleRestriction = (moduleKey: string, field: 'tags' | 'records', values: string[]) => {
    setRestrictionsByModule(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        [field]: values
      }
    }));
  };

  const removeModule = (moduleKey: string) => {
    setSelectedModules(prev => prev.filter(m => m !== moduleKey));
    setRestrictionsByModule(prev => {
      const newState = { ...prev };
      delete newState[moduleKey];
      return newState;
    });
  };

  const clearModuleSelection = (moduleKey: string) => {
    setRestrictionsByModule(prev => ({
      ...prev,
      [moduleKey]: { tags: [], records: [] }
    }));
  };

  const activeModules = useMemo(() => {
    return selectedModules.filter(m => {
      const r = restrictionsByModule[m];
      return r && (r.tags.length > 0 || r.records.length > 0);
    });
  }, [selectedModules, restrictionsByModule]);

  const totals = useMemo(() => {
    let tags = 0;
    let records = 0;
    activeModules.forEach(m => {
      const r = restrictionsByModule[m];
      if (r) {
        tags += r.tags.length;
        records += r.records.length;
      }
    });
    return { modules: activeModules.length, tags, records };
  }, [activeModules, restrictionsByModule]);

  const handleSubmit = () => {
    form.validateFields().then(values => {
      const payload = strategy === 'exclusion' ? {
        type: 'restricted',
        modules: activeModules.map(m => ({
          module: m,
          tags: restrictionsByModule[m]?.tags || [],
          records: restrictionsByModule[m]?.records || []
        }))
      } : {
        type: 'allowed',
        modules: selectedModules.map(m => ({
          module: m,
          tags: form.getFieldValue(['tags', m]) || []
        }))
      };
      console.log('Scope Values:', { ...values, strategy, payload });
      message.success('Control de acceso guardado correctamente');
      navigate('/usuarios/alcance');
    });
  };

  const StrategyCard = ({ type, title, description, icon }: any) => {
    const isSelected = strategy === type;
    const isActiveInclusion = isSelected && type === 'inclusion';
    const isActiveExclusion = isSelected && type === 'exclusion';

    let cardStyle: React.CSSProperties = {
      cursor: 'pointer',
      transition: 'all 0.3s',
      borderWidth: 1,
      height: '100%',
    };

    if (isActiveInclusion) {
      cardStyle = {
        ...cardStyle,
        borderColor: '#52c41a',
        backgroundColor: 'rgba(82, 196, 26, 0.05)',
      };
    } else if (isActiveExclusion) {
      cardStyle = {
        ...cardStyle,
        borderColor: '#434343',
        backgroundColor: '#262626',
      };
    } else {
      cardStyle = {
        ...cardStyle,
        borderColor: '#f0f0f0',
        backgroundColor: '#fafafa',
        opacity: 0.6
      };
    }

    const titleColor = isActiveInclusion ? '#52c41a' : (isActiveExclusion ? '#fff' : '#595959');
    const descColor = isActiveInclusion ? '#52c41a' : (isActiveExclusion ? 'rgba(255,255,255,0.65)' : '#8c8c8c');
    const iconColor = titleColor;

    return (
      <Card 
        hoverable={!isSelected}
        onClick={() => setStrategy(type)}
        style={cardStyle}
        styles={{ body: { padding: 20, height: '100%' } }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
          <div style={{ fontSize: 24, color: iconColor, marginTop: 4 }}>
            {icon}
          </div>
          <div>
            <Text strong style={{ color: titleColor, display: 'block', fontSize: 16, marginBottom: 8 }}>
              {title}
            </Text>
            <Text style={{ color: descColor, fontSize: 14, lineHeight: 1.5 }}>{description}</Text>
          </div>
        </div>
      </Card>
    );
  };

  const ModuleRestrictionCard = ({ moduleKey }: { moduleKey: string }) => {
    const moduleInfo = MODULE_OPTIONS.find(m => m.value === moduleKey);
    const restriction = restrictionsByModule[moduleKey] || { tags: [], records: [] };
    const hasSelection = restriction.tags.length > 0 || restriction.records.length > 0;
    const moduleRecords = MOCK_RECORDS[moduleKey] || [];
    const supportsRecords = moduleRecords.length > 0;

    const getRecordPlaceholder = () => {
      switch (moduleKey) {
        case 'units': return 'Selecciona unidades…';
        case 'zones': return 'Selecciona zonas…';
        case 'rules': return 'Selecciona reglas…';
        case 'devices': return 'Selecciona dispositivos…';
        default: return 'Selecciona registros…';
      }
    };

    return (
      <Card 
        size="small" 
        style={{ marginBottom: 12, borderColor: '#f0f0f0' }}
        styles={{ body: { padding: 16 } }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Space>
            <Avatar 
              size="small" 
              icon={moduleInfo?.icon} 
              style={{ backgroundColor: '#f0f0f0', color: '#666' }} 
            />
            <Text strong>{moduleInfo?.label}</Text>
          </Space>
          <Tag color={hasSelection ? 'success' : 'default'}>
            {hasSelection ? 'Listo' : 'Sin selección'}
          </Tag>
        </div>

        <Row gutter={16}>
          <Col span={supportsRecords ? 12 : 24}>
            <div style={{ marginBottom: 8 }}>
              <Text type="secondary" style={{ fontSize: 13 }}>Etiquetas a restringir</Text>
            </div>
            <Select
              mode="multiple"
              showSearch
              allowClear
              placeholder="Selecciona etiquetas…"
              style={{ width: '100%' }}
              value={restriction.tags}
              onChange={(values) => updateModuleRestriction(moduleKey, 'tags', values)}
              options={MOCK_TAGS.map(t => ({ label: t, value: t }))}
            />
          </Col>
          {supportsRecords && (
            <Col span={12}>
              <div style={{ marginBottom: 8 }}>
                <Text type="secondary" style={{ fontSize: 13 }}>Registros a restringir</Text>
              </div>
              <Select
                mode="multiple"
                showSearch
                allowClear
                placeholder={getRecordPlaceholder()}
                style={{ width: '100%' }}
                value={restriction.records}
                onChange={(values) => updateModuleRestriction(moduleKey, 'records', values)}
                options={moduleRecords}
              />
            </Col>
          )}
        </Row>

        <div style={{ marginTop: 12, display: 'flex', gap: 16 }}>
          <a onClick={() => removeModule(moduleKey)} style={{ fontSize: 13, color: '#8c8c8c' }}>
            Quitar módulo
          </a>
          <a onClick={() => clearModuleSelection(moduleKey)} style={{ fontSize: 13, color: '#8c8c8c' }}>
            Limpiar selección
          </a>
        </div>
      </Card>
    );
  };

  const RestrictionSummary = () => (
    <Card 
      size="small" 
      style={{ 
        background: '#fafafa', 
        borderColor: '#f0f0f0',
        position: 'sticky',
        top: 24
      }}
      styles={{ body: { padding: 16 } }}
    >
      <Text strong style={{ display: 'block', marginBottom: 12 }}>Resumen</Text>
      
      {totals.modules === 0 ? (
        <div style={{ 
          padding: 16, 
          background: '#fff', 
          borderRadius: 6, 
          border: '1px solid #f0f0f0',
          textAlign: 'center'
        }}>
          <GlobalOutlined style={{ fontSize: 24, color: '#52c41a', marginBottom: 8 }} />
          <div>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Acceso global (sin restricciones configuradas)
            </Text>
          </div>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: 12 }}>
            <Text type="secondary" style={{ fontSize: 13 }}>Acceso global excepto:</Text>
          </div>
          
          <div style={{ 
            display: 'flex', 
            gap: 12, 
            marginBottom: 16,
            padding: 12,
            background: '#fff',
            borderRadius: 6,
            border: '1px solid #f0f0f0'
          }}>
            <div style={{ textAlign: 'center', flex: 1 }}>
              <div style={{ fontSize: 20, fontWeight: 600, color: '#262626' }}>{totals.modules}</div>
              <Text type="secondary" style={{ fontSize: 12 }}>Módulos</Text>
            </div>
            <div style={{ textAlign: 'center', flex: 1 }}>
              <div style={{ fontSize: 20, fontWeight: 600, color: '#262626' }}>{totals.tags}</div>
              <Text type="secondary" style={{ fontSize: 12 }}>Etiquetas</Text>
            </div>
            <div style={{ textAlign: 'center', flex: 1 }}>
              <div style={{ fontSize: 20, fontWeight: 600, color: '#262626' }}>{totals.records}</div>
              <Text type="secondary" style={{ fontSize: 12 }}>Registros</Text>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {activeModules.map(m => {
              const moduleInfo = MODULE_OPTIONS.find(mod => mod.value === m);
              const r = restrictionsByModule[m];
              const parts: string[] = [];
              if (r?.tags.length) parts.push(`${r.tags.length} etiqueta${r.tags.length > 1 ? 's' : ''}`);
              if (r?.records.length) parts.push(`${r.records.length} registro${r.records.length > 1 ? 's' : ''}`);
              
              return (
                <div key={m} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <Text>{moduleInfo?.label}:</Text>
                  <Text type="secondary">{parts.join(' · ')}</Text>
                </div>
              );
            })}
          </div>
        </>
      )}
    </Card>
  );

  return (
    <ModuleFormPage
      title="Crear Control de Acceso"
      onCancel={() => navigate('/usuarios/alcance')}
      onSave={handleSubmit}
      saveLabel="Guardar Acceso"
    >
      <Form form={form} layout="vertical" initialValues={{ color: '#1890ff' }}>
        <div style={{ marginBottom: 32 }}>
          <Title level={5} style={{ marginBottom: 16 }}>Identidad</Title>
          <Row gutter={24}>
            <Col span={18}>
              <Form.Item 
                name="name" 
                label="Nombre" 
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

        <div style={{ marginBottom: 32 }}>
          <Title level={5} style={{ marginBottom: 16 }}>Tipo de Acceso</Title>
          <Row gutter={16} style={{ alignItems: 'stretch' }}>
            <Col span={12}>
              <StrategyCard 
                type="inclusion"
                title="Acceso permitido"
                description="Solo verán los registros que coincidan con las etiquetas configuradas"
                icon={<CheckCircleFilled />}
              />
            </Col>
            <Col span={12}>
              <StrategyCard 
                type="exclusion"
                title="Acceso restringido"
                description="Acceso total excepto los registros con etiquetas configuradas"
                icon={<StopOutlined />}
              />
            </Col>
          </Row>
        </div>

        <Divider />

        {strategy === 'inclusion' ? (
          <>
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

            <div style={{ marginBottom: 32 }}>
              <ConfigProvider theme={{ components: { Collapse: { headerPadding: '12px 16px 12px 0px' } } }}>
                <Collapse 
                  expandIconPosition="end"
                  items={[{
                    key: '1',
                    label: <Space style={{ color: '#1890ff', fontSize: 15, fontWeight: 500 }}><PlusOutlined /> Asignación Directa de Registros</Space>,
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
                              options={directLinkModule && MOCK_RECORDS[directLinkModule] ? MOCK_RECORDS[directLinkModule] : []}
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
              </ConfigProvider>
            </div>
          </>
        ) : (
          <div style={{ marginBottom: 32 }}>
            <div style={{ marginBottom: 24 }}>
              <Title level={5} style={{ marginBottom: 8 }}>Acceso restringido</Title>
              <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
                El usuario verá todo por defecto. Aquí defines qué quedará oculto.
              </Text>
              <Text type="secondary" style={{ fontSize: 12, color: '#8c8c8c' }}>
                Agrega módulos solo cuando necesites restringirlos. Si un módulo queda sin selección, no aplicará.
              </Text>
            </div>

            <Row gutter={24}>
              <Col span={16}>
                <div style={{ marginBottom: 16 }}>
                  <Text style={{ display: 'block', marginBottom: 8 }}>Módulos a restringir</Text>
                  <Select
                    mode="multiple"
                    allowClear
                    showSearch
                    placeholder="Selecciona módulos…"
                    style={{ width: '100%' }}
                    value={selectedModules}
                    onChange={handleModuleSelect}
                    options={MODULE_OPTIONS}
                    optionFilterProp="label"
                  />
                </div>

                {selectedModules.map(moduleKey => (
                  <ModuleRestrictionCard key={moduleKey} moduleKey={moduleKey} />
                ))}

                {selectedModules.length === 0 && (
                  <div style={{ 
                    padding: 32, 
                    textAlign: 'center', 
                    background: '#fafafa', 
                    borderRadius: 8,
                    border: '1px dashed #d9d9d9'
                  }}>
                    <GlobalOutlined style={{ fontSize: 32, color: '#bfbfbf', marginBottom: 12 }} />
                    <div>
                      <Text type="secondary">
                        Sin módulos seleccionados. El usuario tendrá acceso global.
                      </Text>
                    </div>
                  </div>
                )}
              </Col>
              <Col span={8}>
                <RestrictionSummary />
              </Col>
            </Row>
          </div>
        )}
      </Form>
      
      {strategy === 'inclusion' && (
        <div style={{ 
          background: '#f6ffed', 
          padding: 16, 
          borderRadius: 8,
          border: '1px solid #b7eb8f',
          marginTop: 24
        }}>
          <Title level={5} style={{ fontSize: 14, margin: 0, marginBottom: 8 }}>Resumen de Acceso</Title>
          {selectedModules.length === 0 ? (
            <Text type="warning"><GlobalOutlined /> Sin módulos configurados</Text>
          ) : (
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text type="secondary">Módulos vinculados:</Text>
                <Text strong>{selectedModules.length}</Text>
              </div>
            </Space>
          )}
        </div>
      )}
    </ModuleFormPage>
  );
};

export default ScopeFormPage;
