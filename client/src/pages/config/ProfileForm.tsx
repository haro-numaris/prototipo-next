import React, { useState, useEffect } from 'react';
import { 
  Form, Input, Button, Switch, Select, Row, Col, Typography, Space, message, Card, Tag, Collapse, Badge
} from 'antd';
import { 
    SaveOutlined, WarningOutlined, ThunderboltOutlined, TeamOutlined, 
    BarChartOutlined, DashboardOutlined, SafetyCertificateOutlined,
    CaretRightOutlined, InfoCircleOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { MODULES_V2, GOVERNANCE_MODULES, INITIAL_DATA } from '../../lib/mockData';
import { ModuleFormPage } from '../../components/common/ModuleComponents';

const { Title, Text } = Typography;
const { CheckableTag } = Tag;
const { Panel } = Collapse;
const { Option, OptGroup } = Select;

const PRESETS = [
  { value: 'custom', label: 'Personalizado' },
  { value: 'read_only', label: 'Solo lectura' },
  { value: 'operational', label: 'Operativo' },
  { value: 'full_access', label: 'Total' },
];

const DANGER_ACTIONS = ['delete', 'deactivate', 'exec_commands', 'authorize_exec', 'change_priority', 'toggle_active', 'export'];

// Group definitions
const GROUPS = [
  {
    key: 'critical',
    title: 'Operación Crítica',
    icon: <ThunderboltOutlined style={{ color: '#faad14' }} />,
    modules: ['events_monitoring'],
    description: 'Funciones de tiempo real y gestión de incidentes.'
  },
  {
    key: 'assets',
    title: 'Gestión de Activos e Inteligencia',
    icon: <DashboardOutlined style={{ color: '#1890ff' }} />,
    modules: ['units_devices', 'rules_zones'],
    description: 'Configuración de flota, dispositivos y lógica de negocio.'
  },
  {
    key: 'admin',
    title: 'Administración y Reportes',
    icon: <BarChartOutlined style={{ color: '#52c41a' }} />,
    modules: ['users', 'reports_templates'],
    description: 'Gestión de usuarios, auditoría y análisis de datos.'
  }
];

const ProfileForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form] = Form.useForm();
  
  // Initialize permissions state
  const [permissions, setPermissions] = useState<Record<string, { enabled: boolean, actions: string[], preset: string }>>({});
  const [initialPermissionsState, setInitialPermissionsState] = useState<Record<string, any>>({});
  const [changesCount, setChangesCount] = useState(0);

  useEffect(() => {
    // Initialize state structure for all modules
    const initialPermissions: Record<string, any> = {};
    
    [...MODULES_V2, ...GOVERNANCE_MODULES].forEach(mod => {
      initialPermissions[mod.key] = {
        enabled: false,
        actions: [],
        preset: 'custom'
      };
    });

    if (id) {
        const profile = INITIAL_DATA.profiles.find(p => p.id === id);
        if (profile) {
            form.setFieldsValue({
                name: profile.name,
                description: profile.description
            });
            // Simulate loading some permissions
             // For demo purposes, enable some random modules if editing
             if (initialPermissions['events_monitoring']) {
                initialPermissions['events_monitoring'].enabled = true;
                initialPermissions['events_monitoring'].preset = 'read_only';
                initialPermissions['events_monitoring'].actions = ['read', 'view_tags'];
             }
        }
    }

    setPermissions(initialPermissions);
    setInitialPermissionsState(JSON.parse(JSON.stringify(initialPermissions)));
  }, [id, form]);

  useEffect(() => {
    // Calculate changes count
    let count = 0;
    Object.keys(permissions).forEach(key => {
        const curr = permissions[key];
        const init = initialPermissionsState[key];
        if (!init) return;
        
        if (curr.enabled !== init.enabled) count++;
        else if (curr.preset !== init.preset) count++;
        else if (curr.actions.length !== init.actions.length) count++;
        else if (!curr.actions.every((v: string) => init.actions.includes(v))) count++;
    });
    setChangesCount(count);
  }, [permissions, initialPermissionsState]);

  const handlePresetChange = (moduleKey: string, preset: string, allActions: any[]) => {
    let newActions: string[] = [];
    
    if (preset === 'full_access') {
      newActions = allActions.map(a => a.value);
    } else if (preset === 'read_only') {
      newActions = allActions
        .filter(a => a.value.includes('read') || a.value.includes('view') || a.label.includes('Leer') || a.label.includes('Ver'))
        .map(a => a.value);
    } else if (preset === 'operational') {
       newActions = allActions
        .filter(a => ['read', 'create', 'update', 'view_tags', 'view_notes'].includes(a.value) || a.value.includes('read') || a.value.includes('view'))
        .map(a => a.value);
    } else {
        newActions = permissions[moduleKey]?.actions || [];
    }

    setPermissions(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        preset,
        actions: newActions,
        enabled: true
      }
    }));
  };

  const handleActionChange = (moduleKey: string, selectedValues: string[]) => {
    setPermissions(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        actions: selectedValues,
        preset: 'custom'
      }
    }));
  };
  
  const handleTagToggle = (moduleKey: string, actionValue: string, checked: boolean) => {
      const currentActions = permissions[moduleKey]?.actions || [];
      const newActions = checked 
        ? [...currentActions, actionValue]
        : currentActions.filter(a => a !== actionValue);
        
      handleActionChange(moduleKey, newActions);
  };

  const toggleModule = (moduleKey: string, checked: boolean) => {
    setPermissions(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        enabled: checked,
      }
    }));
  };

  const onFinish = (values: any) => {
    console.log('Profile saved:', values, permissions);
    message.success('Perfil guardado correctamente');
    navigate('/usuarios/perfiles');
  };

  const ModulePermissionRow = ({ moduleKey, label, actions }: { moduleKey: string, label: string, actions: any[] }) => {
    const current = permissions[moduleKey] || { enabled: false, actions: [], preset: 'custom' };
    
    const standardActions = actions.filter(a => !DANGER_ACTIONS.includes(a.value));
    const dangerActions = actions.filter(a => DANGER_ACTIONS.includes(a.value));

    // Calculate tag count for responsive display
    const tagCount = current.actions.length;

    return (
      <div style={{ padding: '12px 16px', background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
        <Row gutter={[16, 16]} align="middle">
          {/* Column 1: Name & Switch */}
          <Col xs={24} sm={8} md={8} lg={7}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Switch 
                size="small"
                checked={current.enabled} 
                onChange={(checked) => toggleModule(moduleKey, checked)} 
              />
              <Text strong style={{ 
                  fontSize: 14, 
                  color: current.enabled ? 'rgba(0, 0, 0, 0.88)' : '#bfbfbf',
                  transition: 'color 0.3s'
                }}>
                  {label}
              </Text>
            </div>
          </Col>

          {/* Column 2: Preset Selector */}
          <Col xs={12} sm={6} md={5} lg={4}>
             <Select
                value={current.preset}
                style={{ width: '100%' }}
                onChange={(val) => handlePresetChange(moduleKey, val, actions)}
                disabled={!current.enabled}
                size="middle"
                options={PRESETS}
                variant="filled"
                placeholder="Seleccionar..."
            />
          </Col>

          {/* Column 3: Consolidated Actions Dropdown */}
          <Col xs={12} sm={10} md={11} lg={13}>
             {current.enabled ? (
                 <Select
                    mode="multiple"
                    allowClear
                    style={{ width: '100%' }}
                    placeholder="Seleccionar acciones..."
                    value={current.actions}
                    onChange={(vals) => handleActionChange(moduleKey, vals)}
                    maxTagCount="responsive"
                    optionLabelProp="label"
                 >
                    <OptGroup label="Básicos">
                        {standardActions.map(action => (
                            <Option key={action.value} value={action.value} label={action.label}>
                                {action.label}
                            </Option>
                        ))}
                    </OptGroup>
                    
                    {dangerActions.length > 0 && (
                        <OptGroup label="Avanzados / Riesgo">
                            {dangerActions.map(action => (
                                <Option key={action.value} value={action.value} label={action.label}>
                                    <Space>
                                        <WarningOutlined style={{ color: '#cf1322', fontSize: 12 }} />
                                        <span style={{ color: '#cf1322' }}>{action.label}</span>
                                    </Space>
                                </Option>
                            ))}
                        </OptGroup>
                    )}
                 </Select>
             ) : (
                <Text type="secondary" style={{ fontStyle: 'italic', fontSize: 13, paddingLeft: 12 }}>Módulo desactivado</Text>
             )}
          </Col>
        </Row>
      </div>
    );
  };
  
  const GovernanceCard = ({ moduleKey, label, actions }: { moduleKey: string, label: string, actions: any[] }) => {
      const current = permissions[moduleKey] || { enabled: false, actions: [], preset: 'custom' };
      
      return (
          <Card 
            size="small" 
            title={label} 
            style={{ height: '100%', borderColor: '#f0f0f0' }}
            headStyle={{ background: '#fafafa', fontSize: 14 }}
          >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {actions.map(action => {
                      const isChecked = current.actions.includes(action.value);
                      return (
                          <CheckableTag
                            key={action.value}
                            checked={isChecked}
                            onChange={(checked) => handleTagToggle(moduleKey, action.value, checked)}
                            style={{ 
                                border: isChecked ? '1px solid #1890ff' : '1px solid #d9d9d9',
                                background: isChecked ? '#e6f7ff' : '#fff',
                                color: isChecked ? '#1890ff' : 'rgba(0, 0, 0, 0.88)',
                                padding: '4px 12px',
                                fontSize: 13
                            }}
                          >
                              {action.label}
                          </CheckableTag>
                      );
                  })}
              </div>
          </Card>
      );
  };

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#f5f5f5' }}>
        {/* Sticky Header with Counter */}
        <div style={{ padding: '16px 24px', background: '#fff', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
            <div>
                 <Title level={4} style={{ margin: 0 }}>{id ? 'Editar perfil' : 'Crear perfil'}</Title>
                 {changesCount > 0 && (
                     <Tag color="orange" style={{ marginTop: 4 }}>Has modificado {changesCount} permisos</Tag>
                 )}
            </div>
             <Space>
                 <Button onClick={() => navigate('/usuarios/perfiles')}>Cancelar</Button>
             </Space>
        </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
        <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ name: '', description: '' }}>
            
            {/* General Info */}
            <Card bordered style={{ marginBottom: 24, boxShadow: 'none', borderColor: '#f0f0f0' }}>
            <Title level={5} style={{ marginBottom: 24 }}>Información General</Title>
            <Row gutter={24}>
                <Col span={12}>
                <Form.Item name="name" label="Nombre del perfil" rules={[{ required: true }]}>
                    <Input placeholder="Ej. Supervisor de Zona" size="large" />
                </Form.Item>
                </Col>
                <Col span={12}>
                <Form.Item name="description" label="Descripción">
                    <Input placeholder="Breve descripción del rol" size="large" />
                </Form.Item>
                </Col>
            </Row>
            </Card>

            {/* Module Groups with Collapse */}
            <div style={{ marginBottom: 24 }}>
                <Collapse 
                    defaultActiveKey={['critical', 'assets', 'admin']}
                    expandIcon={({ isActive }) => <CaretRightOutlined rotate={isActive ? 90 : 0} />}
                    style={{ background: 'transparent', border: 'none' }}
                >
                    {GROUPS.map(group => (
                        <Panel 
                            key={group.key} 
                            header={
                                <Space>
                                    {group.icon} 
                                    <Text strong>{group.title}</Text>
                                    <Text type="secondary" style={{ fontSize: 12, fontWeight: 400 }}> - {group.description}</Text>
                                </Space>
                            }
                            style={{ 
                                marginBottom: 16, 
                                background: '#fff', 
                                borderRadius: 8, 
                                border: '1px solid #f0f0f0',
                                overflow: 'hidden'
                            }}
                        >
                            <div style={{ margin: '-16px' }}> {/* Counteract Panel padding */}
                                {group.modules.map(modKey => {
                                    const mod = MODULES_V2.find(m => m.key === modKey);
                                    if (!mod) return null;
                                    return (
                                        <ModulePermissionRow 
                                            key={mod.key} 
                                            moduleKey={mod.key} 
                                            label={mod.label} 
                                            actions={mod.actions} 
                                        />
                                    );
                                })}
                            </div>
                        </Panel>
                    ))}
                </Collapse>
            </div>

            {/* Global Governance */}
            <div style={{ marginBottom: 80 }}> {/* Bottom padding for sticky footer */}
                <Title level={5} style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <SafetyCertificateOutlined /> Gobierno Global
                </Title>
                <Row gutter={[16, 16]}>
                    {GOVERNANCE_MODULES.map(mod => (
                        <Col xs={24} md={8} key={mod.key}>
                            <GovernanceCard 
                                moduleKey={mod.key} 
                                label={mod.label} 
                                actions={mod.actions} 
                            />
                        </Col>
                    ))}
                </Row>
            </div>
        </Form>
      </div>
      
      {/* Sticky Footer */}
      <div style={{ 
          position: 'sticky', 
          bottom: 0, 
          left: 0, 
          right: 0, 
          background: '#fff', 
          borderTop: '1px solid #e8e8e8', 
          padding: '16px 24px', 
          display: 'flex', 
          justifyContent: 'flex-end',
          boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
          zIndex: 100
      }}>
          <Space>
              <Button size="large" onClick={() => navigate('/usuarios/perfiles')}>Cancelar</Button>
              <Button type="primary" size="large" icon={<SaveOutlined />} onClick={() => form.submit()}>
                  Guardar Cambios
              </Button>
          </Space>
      </div>
    </div>
  );
};

export default ProfileForm;
