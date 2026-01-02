import React, { useState, useEffect, useMemo } from 'react';
import { 
  Form, Input, Button, Switch, Select, Row, Col, Typography, Checkbox, Space, message, Card, Tag, Badge, Divider, Tooltip
} from 'antd';
import { SaveOutlined, WarningOutlined, ThunderboltOutlined, TeamOutlined, BarChartOutlined, DashboardOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { MODULES_V2, GOVERNANCE_MODULES, INITIAL_DATA } from '../../lib/mockData';
import { ModuleFormPage } from '../../components/common/ModuleComponents';

const { Title, Text } = Typography;
const { CheckableTag } = Tag;

const PRESETS = [
  { value: 'custom', label: 'Personalizado' },
  { value: 'read_only', label: 'Solo lectura' },
  { value: 'operational', label: 'Operativo' },
  { value: 'full_access', label: 'Total' },
];

const DANGER_ACTIONS = ['delete', 'deactivate', 'exec_commands', 'authorize_exec', 'change_priority', 'toggle_active'];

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

  const handleActionChange = (moduleKey: string, checkedValues: string[]) => {
    setPermissions(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        actions: checkedValues,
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

    return (
      <div style={{ padding: '20px 0', borderBottom: '1px solid #f0f0f0' }}>
        <Row gutter={[16, 16]} align="top">
          {/* Level 1: Basic View Switch */}
          <Col xs={24} md={6}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <Switch 
                checked={current.enabled} 
                onChange={(checked) => toggleModule(moduleKey, checked)} 
              />
              <Text strong style={{ fontSize: 15, color: current.enabled ? 'inherit' : '#bfbfbf' }}>{label}</Text>
            </div>
            
             {current.enabled && (
                <div style={{ paddingLeft: 44 }}>
                    <Select
                        value={current.preset}
                        style={{ width: '100%', maxWidth: 200 }}
                        onChange={(val) => handlePresetChange(moduleKey, val, actions)}
                        size="small"
                        options={PRESETS}
                        variant="borderless"
                        className="preset-select"
                        suffixIcon={null}
                        dropdownMatchSelectWidth={false}
                    />
                    <Text type="secondary" style={{ fontSize: 11, display: 'block', marginTop: -4 }}>Preset</Text>
                </div>
             )}
          </Col>

          {/* Level 2 & 3: Actions */}
          <Col xs={24} md={18}>
            {current.enabled && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {/* Standard Actions */}
                    {standardActions.length > 0 && (
                        <Checkbox.Group 
                            style={{ width: '100%' }} 
                            value={current.actions}
                            onChange={(vals) => handleActionChange(moduleKey, vals as string[])}
                        >
                            <Row gutter={[16, 8]}>
                                {standardActions.map(action => (
                                <Col xs={12} sm={8} lg={6} key={action.value}>
                                    <Checkbox value={action.value}>{action.label}</Checkbox>
                                </Col>
                                ))}
                            </Row>
                        </Checkbox.Group>
                    )}

                    {/* Danger Actions - Visually Separated */}
                    {dangerActions.length > 0 && (
                        <div style={{ background: '#fff1f0', padding: '8px 12px', borderRadius: 6, border: '1px dashed #ffa39e' }}>
                             <Space size={16} wrap>
                                <Text type="danger" style={{ fontSize: 12, fontWeight: 600 }}>Zona de Riesgo:</Text>
                                <Checkbox.Group 
                                    value={current.actions}
                                    onChange={(vals) => handleActionChange(moduleKey, vals as string[])}
                                >
                                    <Space size={16} wrap>
                                        {dangerActions.map(action => (
                                            <Checkbox key={action.value} value={action.value} style={{ marginInlineStart: 0 }}>
                                                <span style={{ color: '#cf1322' }}>{action.label}</span>
                                            </Checkbox>
                                        ))}
                                    </Space>
                                </Checkbox.Group>
                             </Space>
                        </div>
                    )}
                </div>
            )}
            {!current.enabled && (
                <Text type="secondary" style={{ fontStyle: 'italic', fontSize: 13 }}>Módulo desactivado</Text>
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
        <div style={{ padding: '16px 24px', background: '#fff', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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

            {/* Module Groups */}
            {GROUPS.map(group => (
                <Card 
                    key={group.key}
                    title={<Space>{group.icon} <span>{group.title}</span></Space>}
                    style={{ marginBottom: 24, boxShadow: 'none', borderColor: '#f0f0f0' }}
                    extra={<Text type="secondary" style={{ fontSize: 12 }}>{group.description}</Text>}
                >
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
                </Card>
            ))}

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
