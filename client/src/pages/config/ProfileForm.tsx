import React, { useState } from 'react';
import { 
  Form, Input, Button, Card, Switch, Select, Row, Col, Typography, Divider, Collapse, Checkbox, Space, Popover, Tree, message, Breadcrumb
} from 'antd';
import { SaveOutlined, ArrowLeftOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { MODULES, FUNCTIONALITIES } from '../../lib/mockData';

const { Title, Text } = Typography;
const { Option } = Select;
const { Panel } = Collapse;

const PERMISSION_LEVELS = [
  { value: 'none', label: 'Sin acceso' },
  { value: 'read', label: 'Solo lectura' },
  { value: 'read_write', label: 'Leer y editar' },
  { value: 'full', label: 'Acceso completo' },
];

const ACTIONS = [
  { label: 'Ver', value: 'read' },
  { label: 'Crear', value: 'create' },
  { label: 'Editar', value: 'update' },
  { label: 'Eliminar', value: 'delete' },
];

const ProfileForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form] = Form.useForm();
  
  // Mock state for permissions
  // In a real app, this would be a map of moduleKey -> { level, specificActions }
  const [permissions, setPermissions] = useState<Record<string, any>>({});

  const handleLevelChange = (moduleKey: string, level: string) => {
    // Auto-set checkboxes based on level
    let actions: string[] = [];
    if (level === 'full') actions = ['read', 'create', 'update', 'delete'];
    else if (level === 'read_write') actions = ['read', 'create', 'update'];
    else if (level === 'read') actions = ['read'];
    
    setPermissions(prev => ({
      ...prev,
      [moduleKey]: { ...prev[moduleKey], level, actions }
    }));
  };

  const handleActionChange = (moduleKey: string, checkedValues: string[]) => {
    // Infer level from checkboxes? Or just keep it custom.
    // For now, simpler logic.
    setPermissions(prev => ({
      ...prev,
      [moduleKey]: { ...prev[moduleKey], actions: checkedValues }
    }));
  };

  const onFinish = (values: any) => {
    console.log('Received values of form: ', values, permissions);
    message.success('Perfil guardado correctamente');
    navigate('/config/perfiles');
  };

  const PermissionRow = ({ moduleLabel, moduleKey }: { moduleLabel: string, moduleKey: string }) => {
    const current = permissions[moduleKey] || { level: 'none', actions: [], enabled: false };
    
    return (
      <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
        <Row align="middle" gutter={16}>
          <Col span={6}>
            <Space>
               <Switch 
                size="small" 
                checked={current.enabled} 
                onChange={(checked) => setPermissions(prev => ({ ...prev, [moduleKey]: { ...prev[moduleKey], enabled: checked } }))} 
              />
              <Text strong={current.enabled}>{moduleLabel}</Text>
            </Space>
          </Col>
          <Col span={6}>
            <Select 
              value={current.level} 
              style={{ width: '100%' }} 
              disabled={!current.enabled}
              onChange={(val) => handleLevelChange(moduleKey, val)}
              options={PERMISSION_LEVELS}
            />
          </Col>
          <Col span={12}>
            {current.enabled && (
              <Checkbox.Group 
                options={ACTIONS} 
                value={current.actions}
                onChange={(vals) => handleActionChange(moduleKey, vals as string[])}
                disabled={current.level === 'none'}
              />
            )}
          </Col>
        </Row>
      </div>
    );
  };

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ marginBottom: 16 }}>
        <Breadcrumb items={[
          { title: <a onClick={() => navigate('/config/perfiles')}>Perfiles</a> },
          { title: id ? 'Editar Perfil' : 'Crear Perfil' },
        ]} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>{id ? 'Editar perfil' : 'Crear perfil'}</Title>
        <Space>
          <Button onClick={() => navigate('/config/perfiles')}>Cancelar</Button>
          <Button type="primary" icon={<SaveOutlined />} onClick={() => form.submit()}>
            Guardar
          </Button>
        </Space>
      </div>

      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ name: '', description: '' }}>
        <Card title="Información general" style={{ marginBottom: 24 }} bordered={false}>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item name="name" label="Nombre del perfil" rules={[{ required: true }]}>
                <Input placeholder="Ej. Supervisor de Zona" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="description" label="Descripción">
                <Input placeholder="Breve descripción del rol" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="Permisos por módulo" bordered={false}>
          <div style={{ marginBottom: 24 }}>
            <Title level={5}>Módulos principales</Title>
            {MODULES.map(mod => (
              <PermissionRow key={mod.key} moduleKey={mod.key} moduleLabel={mod.label} />
            ))}
          </div>
          
          <Divider />

          <div>
            <Title level={5}>Funcionalidades globales</Title>
            <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
              Estos permisos afectan funcionalidades transversales en toda la plataforma.
            </Text>
            {FUNCTIONALITIES.map(func => (
              <PermissionRow key={func.key} moduleKey={func.key} moduleLabel={func.label} />
            ))}
          </div>
        </Card>
      </Form>
    </div>
  );
};

export default ProfileForm;
