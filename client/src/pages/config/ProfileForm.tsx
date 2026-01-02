import React, { useState, useEffect } from 'react';
import { 
  Form, Input, Button, Switch, Select, Row, Col, Typography, Checkbox, Space, message, Divider
} from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { MODULES_V2, GOVERNANCE_MODULES, INITIAL_DATA } from '../../lib/mockData';
import { ModuleFormPage } from '../../components/common/ModuleComponents';

const { Title, Text } = Typography;

const PRESETS = [
  { value: 'custom', label: 'Personalizado' },
  { value: 'read_only', label: 'Solo lectura' },
  { value: 'full_access', label: 'Acceso total' },
];

const ProfileForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form] = Form.useForm();
  
  // Initialize permissions state
  const [permissions, setPermissions] = useState<Record<string, { enabled: boolean, actions: string[], preset: string }>>({});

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
        // Load existing profile data (mock)
        const profile = INITIAL_DATA.profiles.find(p => p.id === id);
        if (profile) {
            form.setFieldsValue({
                name: profile.name,
                description: profile.description
            });
            // Here we would map real permissions to our state
            // For now, we just simulate some random state if editing
            // Or leave blank
        }
    }

    setPermissions(initialPermissions);
  }, [id, form]);

  const handlePresetChange = (moduleKey: string, preset: string, allActions: any[]) => {
    let newActions: string[] = [];
    
    if (preset === 'full_access') {
      newActions = allActions.map(a => a.value);
    } else if (preset === 'read_only') {
      // Find actions that look like read/view
      newActions = allActions
        .filter(a => a.value.includes('read') || a.value.includes('view') || a.label.includes('Leer') || a.label.includes('Ver'))
        .map(a => a.value);
    } else {
        // Custom - keep existing or clear? Let's keep current checks if switching to custom, 
        // but usually switching TO custom implies we just leave it as is.
        // If switching FROM a preset, we might want to keep the preset's values as a starting point.
        newActions = permissions[moduleKey]?.actions || [];
    }

    setPermissions(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        preset,
        actions: newActions,
        enabled: true // Auto enable module if selecting a preset
      }
    }));
  };

  const handleActionChange = (moduleKey: string, checkedValues: string[]) => {
    setPermissions(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        actions: checkedValues,
        preset: 'custom' // Switch to custom automatically when manually checking boxes
      }
    }));
  };

  const toggleModule = (moduleKey: string, checked: boolean) => {
    setPermissions(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        enabled: checked,
        // Optional: clear actions if disabled? Or keep them? Let's keep them for UX convenience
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

    return (
      <div style={{ padding: '16px 0', borderBottom: '1px solid #f0f0f0' }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} md={8}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <Switch 
                checked={current.enabled} 
                onChange={(checked) => toggleModule(moduleKey, checked)} 
              />
              <Text strong style={{ fontSize: 15 }}>{label}</Text>
            </div>
            <div style={{ paddingLeft: 44 }}>
                <Select
                    value={current.preset}
                    style={{ width: '100%', maxWidth: 200 }}
                    onChange={(val) => handlePresetChange(moduleKey, val, actions)}
                    disabled={!current.enabled}
                    size="small"
                    options={PRESETS}
                />
            </div>
          </Col>
          <Col xs={24} md={16}>
            <Checkbox.Group 
              style={{ width: '100%' }} 
              value={current.actions}
              onChange={(vals) => handleActionChange(moduleKey, vals as string[])}
              disabled={!current.enabled}
            >
              <Row gutter={[16, 12]}>
                {actions.map(action => (
                  <Col span={8} key={action.value}>
                    <Checkbox value={action.value}>{action.label}</Checkbox>
                  </Col>
                ))}
              </Row>
            </Checkbox.Group>
          </Col>
        </Row>
      </div>
    );
  };

  return (
    <ModuleFormPage
      title={id ? 'Editar perfil' : 'Crear perfil'}
      onCancel={() => navigate('/usuarios/perfiles')}
      onSave={() => form.submit()}
      saveLabel="Guardar"
    >
      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ name: '', description: '' }}>
        
        {/* General Info */}
        <div style={{ marginBottom: 32, background: '#fff', padding: 24, borderRadius: 8, border: '1px solid #f0f0f0' }}>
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
        </div>

        {/* Modules & Actions */}
        <div style={{ marginBottom: 32, background: '#fff', padding: 24, borderRadius: 8, border: '1px solid #f0f0f0' }}>
          <Title level={5} style={{ marginBottom: 8 }}>Permisos por Módulo</Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
            Configure el acceso granular para cada módulo del sistema.
          </Text>
          
          {MODULES_V2.map(mod => (
            <ModulePermissionRow 
              key={mod.key} 
              moduleKey={mod.key} 
              label={mod.label} 
              actions={mod.actions} 
            />
          ))}
        </div>

        {/* Global Governance */}
        <div style={{ marginBottom: 24, background: '#fff', padding: 24, borderRadius: 8, border: '1px solid #f0f0f0' }}>
          <Title level={5} style={{ marginBottom: 8 }}>Gobierno Global</Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
            Gestión de catálogos maestros y configuraciones transversales.
          </Text>
          
          {GOVERNANCE_MODULES.map(mod => (
            <ModulePermissionRow 
              key={mod.key} 
              moduleKey={mod.key} 
              label={mod.label} 
              actions={mod.actions} 
            />
          ))}
        </div>

      </Form>
    </ModuleFormPage>
  );
};

export default ProfileForm;
