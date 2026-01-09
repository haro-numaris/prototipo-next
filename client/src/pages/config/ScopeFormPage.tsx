import React, { useState, useMemo } from 'react';
import { 
  Form, Input, Button, Card, Select, 
  Typography, Space, Row, Col, Tag, Steps,
  Divider, Avatar, message
} from 'antd';
import { 
  EnvironmentOutlined, 
  CarOutlined, UserOutlined, FileTextOutlined,
  CheckCircleOutlined, GlobalOutlined, StopOutlined, TagOutlined,
  DesktopOutlined, BellOutlined, BarChartOutlined, AlertOutlined,
  CheckOutlined, SettingOutlined, UnorderedListOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useScopesStore } from '../../lib/scopesStore';

const { Title, Text } = Typography;
const { TextArea } = Input;

const MODULE_OPTIONS = [
  { label: 'Unidades', value: 'units', icon: <CarOutlined /> },
  { label: 'Zonas', value: 'zones', icon: <EnvironmentOutlined /> },
  { label: 'Reglas', value: 'rules', icon: <FileTextOutlined /> },
  { label: 'Eventos', value: 'events', icon: <BellOutlined /> },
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
    reports: [],
  users: [],
};

interface ModuleRestriction {
  tags: string[];
  records: string[];
}

// Mock scopes for edit mode
const MOCK_SCOPES = [
  { 
    id: '2', 
    name: 'Zona Norte', 
    description: 'Limitado a unidades y operaciones en la región norte.',
    strategy: 'inclusion' as const,
    restrictionsByModule: {
      units: { tags: ['Zona Norte', 'Walmart'], records: [] },
      zones: { tags: ['Centro'], records: [] }
    }
  },
  { 
    id: '3', 
    name: 'Flota Premium', 
    description: 'Acceso exclusivo a vehículos de gama alta.',
    strategy: 'inclusion' as const,
    restrictionsByModule: {
      units: { tags: ['Flota Premium', 'VIP'], records: [] }
    }
  },
  {
    id: '4',
    name: 'Sin Ventas',
    description: 'Acceso global excepto departamento de ventas.',
    strategy: 'exclusion' as const,
    restrictionsByModule: {
      events: { tags: ['Ventas'], records: [] }
    }
  }
];

const ScopeFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const { scopes, addScope, updateScope } = useScopesStore();
  const existingScope = isEditMode ? scopes.find(s => s.id === id) || MOCK_SCOPES.find(s => s.id === id) : null;
  
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(isEditMode ? 1 : 0);
  const [strategy, setStrategy] = useState<'inclusion' | 'exclusion' | null>(existingScope?.strategy || null);
  const [selectedModules, setSelectedModules] = useState<string[]>(existingScope?.restrictionsByModule ? Object.keys(existingScope.restrictionsByModule) : []);
  const [restrictionsByModule, setRestrictionsByModule] = useState<{ [key: string]: ModuleRestriction }>(existingScope?.restrictionsByModule || {});
  const [formData, setFormData] = useState({ name: existingScope?.name || '', description: existingScope?.description || '' });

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
    const moduleLabels: { [key: string]: string } = {
      units: 'Unidades',
      zones: 'Zonas',
      rules: 'Reglas',
      events: 'Eventos',
      reports: 'Reportes',
      devices: 'Dispositivos',
      users: 'Usuarios'
    };
    
    const tagsByModule = activeModules.flatMap(m => {
      const tags = restrictionsByModule[m]?.tags || [];
      return tags.map(tag => ({ name: tag, module: moduleLabels[m] || m }));
    });
    
    const allTags = activeModules.flatMap(m => restrictionsByModule[m]?.tags || []);
    
    const scopeData = {
      name: formData.name,
      description: formData.description,
      strategy: strategy as 'inclusion' | 'exclusion',
      tags: allTags,
      tagsByModule,
      color: strategy === 'inclusion' ? '#52c41a' : '#ff4d4f'
    };
    
    if (isEditMode && id) {
      updateScope(id, scopeData);
      message.success('Control de acceso actualizado correctamente');
    } else {
      addScope(scopeData);
      message.success('Control de acceso creado correctamente');
    }
    navigate('/usuarios/alcance');
  };

  const nextStep = () => {
    if (currentStep === 0 && !strategy) {
      message.warning('Selecciona un tipo de acceso');
      return;
    }
    if (currentStep === 1) {
      if (!formData.name.trim()) {
        message.warning('El nombre es requerido');
        return;
      }
    }
    setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const AccessTypeCard = ({ type, title, description, icon }: { type: 'inclusion' | 'exclusion'; title: string; description: string; icon: React.ReactNode }) => {
    const isInclusion = type === 'inclusion';
    const [isHovered, setIsHovered] = useState(false);

    const handleSelect = () => {
      setStrategy(type);
      if (type === 'inclusion') {
        const allModules = MODULE_OPTIONS.map(m => m.value);
        setSelectedModules(allModules);
        const newRestrictions: { [key: string]: ModuleRestriction } = {};
        allModules.forEach(m => {
          newRestrictions[m] = { tags: [], records: [] };
        });
        setRestrictionsByModule(newRestrictions);
      }
      setCurrentStep(1);
    };

    const hoverColor = isInclusion ? '#52c41a' : '#ff4d4f';

    return (
      <Card 
        hoverable
        onClick={handleSelect}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{ 
          cursor: 'pointer',
          borderColor: isHovered ? hoverColor : '#f0f0f0',
          backgroundColor: '#fff',
          transition: 'all 0.3s',
          height: '100%',
          textAlign: 'center'
        }}
        styles={{ body: { padding: 32 } }}
      >
        <div style={{ 
          width: 64, 
          height: 64, 
          borderRadius: '50%', 
          background: isHovered ? hoverColor : '#f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px',
          fontSize: 28,
          color: isHovered ? '#fff' : '#8c8c8c',
          transition: 'all 0.3s'
        }}>
          {icon}
        </div>
        <Title level={5} style={{ marginBottom: 8 }}>{title}</Title>
        <Text type="secondary" style={{ fontSize: 14 }}>{description}</Text>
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
        case 'units': return 'Seleccionar unidades';
        case 'zones': return 'Seleccionar zonas';
        case 'rules': return 'Seleccionar reglas';
        case 'devices': return 'Seleccionar dispositivos';
        default: return 'Seleccionar registros';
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
              <Text type="secondary" style={{ fontSize: 13 }}>
                {strategy === 'exclusion' ? 'Etiquetas a restringir' : 'Etiquetas a permitir'}
              </Text>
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
                <Text type="secondary" style={{ fontSize: 13 }}>
                  {strategy === 'exclusion' ? 'Registros a restringir' : 'Registros a permitir'}
                </Text>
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

  const [moduleAccessMode, setModuleAccessMode] = useState<{ [key: string]: 'all' | 'custom' }>({});

  const InclusionModuleRow = ({ moduleKey }: { moduleKey: string }) => {
    const moduleInfo = MODULE_OPTIONS.find(m => m.value === moduleKey);
    const restriction = restrictionsByModule[moduleKey] || { tags: [], records: [] };
    const moduleRecords = MOCK_RECORDS[moduleKey] || [];
    const supportsRecords = moduleRecords.length > 0;
    const accessMode = moduleAccessMode[moduleKey] || 'all';

    const getModulePlural = () => {
      switch (moduleKey) {
        case 'units': return 'las unidades';
        case 'zones': return 'las zonas';
        case 'rules': return 'las reglas';
        case 'events': return 'los eventos';
        case 'reports': return 'los reportes';
        case 'devices': return 'los dispositivos';
        case 'users': return 'los usuarios';
        default: return 'los registros';
      }
    };

    const getRecordPlaceholder = () => {
      switch (moduleKey) {
        case 'units': return 'Seleccionar unidades';
        case 'zones': return 'Seleccionar zonas';
        case 'rules': return 'Seleccionar reglas';
        case 'devices': return 'Seleccionar dispositivos';
        default: return 'Seleccionar registros';
      }
    };

    const handleModeChange = (mode: 'all' | 'custom') => {
      setModuleAccessMode(prev => ({ ...prev, [moduleKey]: mode }));
      if (mode === 'all') {
        updateModuleRestriction(moduleKey, 'tags', []);
        updateModuleRestriction(moduleKey, 'records', []);
      }
    };

    return (
      <div>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          padding: '16px 0'
        }}>
          <Space>
            <span style={{ color: '#8c8c8c' }}>{moduleInfo?.icon}</span>
            <Text>{moduleInfo?.label} visibles</Text>
          </Space>
          <Select
            value={accessMode}
            onChange={handleModeChange}
            style={{ width: '50%' }}
            options={[
              { label: `Todas ${getModulePlural()}`, value: 'all' },
              { label: 'Personalizado', value: 'custom' }
            ]}
          />
        </div>

        {accessMode === 'custom' && (
          <div style={{ paddingBottom: 16 }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '12px 0'
            }}>
              <Space style={{ paddingLeft: 24 }}>
                <TagOutlined style={{ color: '#8c8c8c' }} />
                <Text type="secondary">{moduleInfo?.label} con etiquetas</Text>
              </Space>
              <Select
                mode="multiple"
                showSearch
                allowClear
                placeholder="Seleccionar etiquetas"
                style={{ width: '50%' }}
                value={restriction.tags}
                onChange={(values) => updateModuleRestriction(moduleKey, 'tags', values)}
                options={MOCK_TAGS.map(t => ({ label: t, value: t }))}
              />
            </div>

            {supportsRecords && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '12px 0'
              }}>
                <Space style={{ paddingLeft: 24 }}>
                  <span style={{ color: '#8c8c8c' }}>{moduleInfo?.icon}</span>
                  <Text type="secondary">{moduleInfo?.label} específicos</Text>
                </Space>
                <Select
                  mode="multiple"
                  showSearch
                  allowClear
                  placeholder={getRecordPlaceholder()}
                  style={{ width: '50%' }}
                  value={restriction.records}
                  onChange={(values) => updateModuleRestriction(moduleKey, 'records', values)}
                  options={moduleRecords}
                />
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const RestrictionSummary = () => (
    <Card 
      size="small" 
      style={{ background: '#fafafa', borderColor: '#f0f0f0' }}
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
              {strategy === 'exclusion' 
                ? 'Acceso global (sin restricciones configuradas)' 
                : 'Sin módulos configurados'}
            </Text>
          </div>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: 12 }}>
            <Text type="secondary" style={{ fontSize: 13 }}>
              {strategy === 'exclusion' ? 'Acceso global excepto:' : 'Acceso limitado a:'}
            </Text>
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

  const stepItems = [
    { title: 'Tipo de acceso' },
    { title: 'Configuración' },
    { title: 'Confirmación' },
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ 
        padding: '16px 24px', 
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#fafafa'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button type="text" onClick={() => navigate('/usuarios/alcance')}>←</Button>
          <div>
            <Title level={5} style={{ margin: 0 }}>{isEditMode ? 'Editar Control de Acceso' : 'Crear Control de Acceso'}</Title>
            {strategy && (
              <Text type="secondary" style={{ fontSize: 13 }}>
                {strategy === 'inclusion' ? 'Acceso permitido' : 'Acceso restringido'}
              </Text>
            )}
          </div>
        </div>
        <Space>
          <Button onClick={() => navigate('/usuarios/alcance')}>Cancelar</Button>
          <Button 
            type="primary" 
            onClick={handleSubmit}
            disabled={currentStep !== 2}
          >
            Guardar
          </Button>
        </Space>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '32px 24px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <Steps 
            current={currentStep} 
            items={stepItems}
            style={{ marginBottom: 48 }}
          />

          {currentStep === 0 && (
            <div style={{ textAlign: 'center', paddingTop: 48 }}>
              <Title level={4} style={{ marginBottom: 8 }}>Selecciona el tipo de acceso para comenzar</Title>
              <Text type="secondary" style={{ display: 'block', marginBottom: 48 }}>
                Define cómo se controlará la visibilidad de los datos
              </Text>
              
              <Row gutter={24} justify="center">
                <Col span={10}>
                  <AccessTypeCard 
                    type="inclusion"
                    title="Acceso permitido"
                    description="Solo verán los registros que coincidan con las etiquetas configuradas"
                    icon={<CheckCircleOutlined />}
                  />
                </Col>
                <Col span={10}>
                  <AccessTypeCard 
                    type="exclusion"
                    title="Acceso restringido"
                    description="Acceso total excepto los registros con etiquetas configuradas"
                    icon={<StopOutlined />}
                  />
                </Col>
              </Row>
            </div>
          )}

          {currentStep === 1 && (
            <div>
              <Card style={{ marginBottom: 24, borderColor: '#f0f0f0' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                  <SettingOutlined style={{ color: '#8c8c8c', fontSize: 18, marginTop: 2 }} />
                  <div>
                    <Text strong style={{ display: 'block' }}>Información general</Text>
                    <Text type="secondary" style={{ fontSize: 13 }}>Nombre y descripción del control de acceso</Text>
                  </div>
                </div>

                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: '1px solid #f0f0f0'
                }}>
                  <Text>
                    <span style={{ color: '#ff4d4f' }}>*</span> Nombre
                  </Text>
                  <Input 
                    placeholder="Ej. Acceso Regional Norte" 
                    style={{ width: '50%' }}
                    value={formData.name}
                    onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'flex-start',
                  padding: '12px 0'
                }}>
                  <Text style={{ paddingTop: 4 }}>Descripción (opcional)</Text>
                  <TextArea 
                    rows={2} 
                    placeholder="Descripción opcional para contexto interno..."
                    style={{ width: '50%' }}
                    value={formData.description}
                    onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </Card>

              <Card style={{ borderColor: '#f0f0f0' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                  <UnorderedListOutlined style={{ color: '#8c8c8c', fontSize: 18, marginTop: 2 }} />
                  <div>
                    <Text strong style={{ display: 'block' }}>
                      {strategy === 'exclusion' ? 'Acceso restringido' : 'Acceso permitido por módulo'}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      {strategy === 'exclusion' 
                        ? 'El usuario verá todo por defecto. Aquí defines qué quedará oculto.'
                        : 'El usuario solo verá los registros específicos o con etiquetas seleccionadas que coincidan con los módulos de su perfil asignado.'}
                    </Text>
                  </div>
                </div>
                {strategy === 'exclusion' && (
                  <Text type="secondary" style={{ fontSize: 12, color: '#8c8c8c', display: 'block', marginBottom: 24 }}>
                    Agrega módulos solo cuando necesites restringirlos. Si un módulo queda sin selección, no aplicará.
                  </Text>
                )}

                {strategy === 'exclusion' ? (
                  <div>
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
                  </div>
                ) : (
                  <div>
                    {selectedModules.map(moduleKey => (
                      <InclusionModuleRow key={moduleKey} moduleKey={moduleKey} />
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}

          {currentStep === 2 && (
            <div>
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <div style={{ 
                  width: 64, height: 64, borderRadius: '50%', 
                  background: '#52c41a',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 16px',
                  color: '#fff', fontSize: 28
                }}>
                  <CheckOutlined />
                </div>
                <Title level={4} style={{ marginBottom: 8 }}>Confirmar configuración</Title>
                <Text type="secondary">Revisa los detalles antes de guardar</Text>
              </div>

              <Card style={{ maxWidth: 600, margin: '0 auto', borderColor: '#f0f0f0' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 16, borderBottom: '1px solid #f0f0f0' }}>
                    <Text type="secondary">Nombre</Text>
                    <Text strong>{formData.name || '—'}</Text>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 16, borderBottom: '1px solid #f0f0f0' }}>
                    <Text type="secondary">Tipo de acceso</Text>
                    <Tag color={strategy === 'inclusion' ? 'success' : 'blue'}>
                      {strategy === 'inclusion' ? 'Acceso permitido' : 'Acceso restringido'}
                    </Tag>
                  </div>

                  {formData.description && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 16, borderBottom: '1px solid #f0f0f0' }}>
                      <Text type="secondary">Descripción</Text>
                      <Text style={{ maxWidth: 300, textAlign: 'right' }}>{formData.description}</Text>
                    </div>
                  )}

                  <div style={{ paddingBottom: 16, borderBottom: '1px solid #f0f0f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                      <Text type="secondary">Configuración</Text>
                      <Text strong>{totals.modules} módulo{totals.modules !== 1 ? 's' : ''} activo{totals.modules !== 1 ? 's' : ''}</Text>
                    </div>
                    
                    {activeModules.length > 0 ? (
                      <div style={{ background: '#fafafa', padding: 12, borderRadius: 6 }}>
                        {activeModules.map(m => {
                          const moduleInfo = MODULE_OPTIONS.find(mod => mod.value === m);
                          const r = restrictionsByModule[m];
                          return (
                            <div key={m} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                              <Text>{moduleInfo?.label}</Text>
                              <Text type="secondary">
                                {r?.tags.length ? `${r.tags.length} etiq.` : ''} 
                                {r?.tags.length && r?.records.length ? ' · ' : ''}
                                {r?.records.length ? `${r.records.length} reg.` : ''}
                              </Text>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <Text type="secondary" style={{ fontSize: 13 }}>
                        {strategy === 'exclusion' ? 'Acceso global sin restricciones' : 'Sin configuración'}
                      </Text>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>

      <div style={{ 
        padding: '16px 24px', 
        borderTop: '1px solid #f0f0f0',
        display: 'flex',
        justifyContent: 'space-between',
        background: '#fff'
      }}>
        <Button 
          onClick={prevStep} 
          disabled={currentStep === 0}
        >
          Anterior
        </Button>
        {currentStep < 2 ? (
          <Button type="primary" onClick={nextStep}>
            Siguiente
          </Button>
        ) : (
          <Button type="primary" onClick={handleSubmit}>
            Guardar Control de Acceso
          </Button>
        )}
      </div>
    </div>
  );
};

export default ScopeFormPage;
