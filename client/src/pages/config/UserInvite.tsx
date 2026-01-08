import React, { useState } from 'react';
import { 
  Form, Input, Button, Select, Radio, Card, Row, Col, Typography, 
  Divider, Space, Tag, Alert 
} from 'antd';
import { 
  UserOutlined, MailOutlined, SafetyCertificateOutlined, 
  GlobalOutlined, CheckCircleOutlined, StopOutlined, InfoCircleOutlined 
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ModuleFormPage } from '../../components/common/ModuleComponents';
import { INITIAL_DATA } from '../../lib/mockData';
import { useProfileStore } from '../../lib/profileStore';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const UserInvite: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const profiles = useProfileStore((state) => state.profiles);
  
  const activeProfiles = profiles.filter(p => p.status === 'active');
  
  // 'full' = Total (Ver toda la flota)
  // 'custom' = Personalizado (Definir reglas de acceso)
  const [scopeMode, setScopeMode] = useState<'full' | 'custom'>('full');

  const handleSubmit = () => {
    form.validateFields().then(values => {
      console.log('User Values:', { 
        ...values, 
        scopeMode,
        // Ensure we send arrays even if empty when in custom mode
        allowedTags: scopeMode === 'custom' ? values.allowedTags : [],
        deniedTags: scopeMode === 'custom' ? values.deniedTags : []
      });
      // Mock success
      navigate('/usuarios');
    });
  };

  return (
    <ModuleFormPage
      title="Invitar Nuevo Usuario"
      onCancel={() => navigate('/usuarios')}
      onSave={handleSubmit}
      saveLabel="Enviar Invitación"
    >
      <Form 
        form={form} 
        layout="vertical" 
        initialValues={{ 
          profileId: 'sys-operator',
          scopeMode: 'full'
        }}
      >
        {/* 1. Información General */}
        <div style={{ marginBottom: 32 }}>
          <Title level={5} style={{ marginBottom: 24 }}>Información General</Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item 
                name="name" 
                label="Nombre Completo" 
                rules={[{ required: true, message: 'El nombre es requerido' }]}
              >
                <Input prefix={<UserOutlined style={{ color: '#bfbfbf' }} />} placeholder="Ej. Juan Pérez" size="large" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item 
                name="email" 
                label="Correo Electrónico" 
                rules={[
                  { required: true, message: 'El correo es requerido' },
                  { type: 'email', message: 'Ingrese un correo válido' }
                ]}
              >
                <Input prefix={<MailOutlined style={{ color: '#bfbfbf' }} />} placeholder="juan.perez@empresa.com" size="large" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="description" label="Descripción / Cargo">
                <TextArea rows={2} placeholder="Ej. Supervisor de turno nocturno..." />
              </Form.Item>
            </Col>
          </Row>
        </div>

        <Divider />

        {/* 2. Sistema (Perfil) */}
        <div style={{ marginBottom: 32 }}>
          <Title level={5} style={{ marginBottom: 24 }}>Sistema y Permisos</Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item 
                name="profileId" 
                label="Perfil de Acceso" 
                rules={[{ required: true }]}
                extra="Define qué acciones puede realizar el usuario (Crear, Editar, Ver)."
              >
                <Select size="large" placeholder="Seleccione un perfil">
                  <Select.OptGroup label="Sistema">
                    {activeProfiles.filter(p => p.type === 'system').map(p => (
                      <Option key={p.id} value={p.id}>{p.name}</Option>
                    ))}
                  </Select.OptGroup>
                  {activeProfiles.filter(p => p.type === 'custom').length > 0 && (
                    <Select.OptGroup label="Personalizados">
                      {activeProfiles.filter(p => p.type === 'custom').map(p => (
                        <Option key={p.id} value={p.id}>{p.name}</Option>
                      ))}
                    </Select.OptGroup>
                  )}
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </div>

        <Divider />

        {/* 3. Control de Acceso */}
        <div style={{ marginBottom: 24 }}>
          <Title level={5} style={{ marginBottom: 16 }}>Control de Acceso</Title>
          
          <Form.Item name="scopeMode" style={{ marginBottom: 24 }}>
            <Radio.Group 
              onChange={(e) => setScopeMode(e.target.value)} 
              value={scopeMode}
              optionType="button"
              buttonStyle="solid"
            >
              <Radio.Button value="full" style={{ padding: '0 24px' }}>
                <Space><GlobalOutlined /> Total (Ver toda la flota)</Space>
              </Radio.Button>
              <Radio.Button value="custom" style={{ padding: '0 24px' }}>
                <Space><SafetyCertificateOutlined /> Personalizado (Definir reglas)</Space>
              </Radio.Button>
            </Radio.Group>
          </Form.Item>

          {/* Conditional Logic Phrase Container */}
          {scopeMode === 'custom' && (
            <div style={{ 
              background: '#fafafa', 
              padding: 24, 
              borderRadius: 8, 
              border: '1px solid #f0f0f0' 
            }}>
              <Row gutter={24}>
                {/* Campo 1: Inclusión */}
                <Col span={24} style={{ marginBottom: 24 }}>
                  <Form.Item 
                    name="allowedTags"
                    label={
                      <Space>
                        <CheckCircleOutlined style={{ color: '#52c41a' }} /> 
                        <span style={{ fontWeight: 600 }}>Permitir Acceso a:</span>
                      </Space>
                    }
                    help="Etiquetas que definen el acceso base del usuario."
                  >
                    <Select 
                      mode="multiple" 
                      placeholder="Ej. Zona Norte, Flota Walmart..." 
                      size="large"
                      style={{ width: '100%' }}
                      options={INITIAL_DATA.tags.map(t => ({ label: t, value: t }))}
                      tagRender={(props) => (
                        <Tag color="success" closable={props.closable} onClose={props.onClose} style={{ marginRight: 3 }}>
                          {props.label}
                        </Tag>
                      )}
                    />
                  </Form.Item>
                </Col>

                {/* Campo 2: Exclusión */}
                <Col span={24}>
                  <Form.Item 
                    name="deniedTags"
                    label={
                      <Space>
                        <StopOutlined style={{ color: '#ff4d4f' }} /> 
                        <span style={{ fontWeight: 600 }}>Restringir acceso a:</span>
                      </Space>
                    }
                  >
                    <Select 
                      mode="multiple" 
                      status="error"
                      placeholder="Ej. Vehículos en Taller, Zona Riesgo..." 
                      size="large"
                      style={{ width: '100%' }}
                      options={INITIAL_DATA.tags.map(t => ({ label: t, value: t }))}
                      tagRender={(props) => (
                        <Tag color="error" closable={props.closable} onClose={props.onClose} style={{ marginRight: 3 }}>
                          {props.label}
                        </Tag>
                      )}
                    />
                  </Form.Item>
                </Col>
              </Row>
              
              <div style={{ marginTop: 16, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <InfoCircleOutlined style={{ color: '#faad14', marginTop: 3 }} />
                <Text type="secondary" style={{ fontSize: 13 }}>
                  La restricción siempre prevalece: si un activo coincide con una etiqueta de exclusión, no será visible aunque también tenga una etiqueta permitida.
                </Text>
              </div>
            </div>
          )}
        </div>
      </Form>
    </ModuleFormPage>
  );
};

export default UserInvite;
