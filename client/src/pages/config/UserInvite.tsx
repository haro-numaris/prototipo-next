import React, { useState, useEffect } from 'react';
import { 
  Form, Input, Button, Select, Radio, Row, Col, Typography, 
  Divider, Space, Tag, Alert, Switch, DatePicker, message, Tooltip
} from 'antd';
import { 
  UserOutlined, MailOutlined, SafetyCertificateOutlined, 
  GlobalOutlined, CheckCircleOutlined, StopOutlined, InfoCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ModuleFormPage } from '../../components/common/ModuleComponents';
import { INITIAL_DATA } from '../../lib/mockData';
import { useProfileStore } from '../../lib/profileStore';
import { useUsersStore } from '../../lib/usersStore';
import { useAuth } from '../../lib/authContext';
import { canAssignProfile } from '../../lib/authUtils';
import dayjs from 'dayjs';
import { 
  ConfigCard, ConfigSection, FormLabel, ConfigRow, ConfigCol 
} from '../../components/common/ConfigComponents';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const UserInvite: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  const profiles = useProfileStore((state) => state.profiles);
  const { addUser } = useUsersStore();
  const { currentUser } = useAuth();
  
  const activeProfiles = profiles.filter(p => p.status === 'active');
  
  // 'full' = Total (Ver toda la flota)
  // 'custom' = Personalizado (Definir reglas de acceso)
  const [scopeMode, setScopeMode] = useState<'full' | 'custom'>('full');
  const [isTemporary, setIsTemporary] = useState(false);
  const [duration, setDuration] = useState<string>('3d');
  const [selectedProfile, setSelectedProfile] = useState<string>('sys-operator');

  const durationOptions = [
    { label: '24 horas', value: '24h' },
    { label: '3 días', value: '3d' },
    { label: '7 días', value: '7d' },
    { label: '14 días', value: '14d' },
    { label: 'Personalizado', value: 'custom' }
  ];

  const calculateExpiration = (dur: string) => {
    const now = dayjs();
    switch (dur) {
      case '24h': return now.add(24, 'hour');
      case '3d': return now.add(3, 'day');
      case '7d': return now.add(7, 'day');
      case '14d': return now.add(14, 'day');
      default: return now.add(3, 'day');
    }
  };

  useEffect(() => {
    if (isTemporary && duration !== 'custom') {
      form.setFieldValue('expiresAt', calculateExpiration(duration));
    }
  }, [duration, isTemporary]);

  const isAdminProfile = selectedProfile === 'sys-admin';

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      const newUser = {
         ...values,
         status: 'pending',
         lastAccess: new Date().toISOString(),
         visibilityScope: scopeMode === 'custom' ? 'restricted' : 'full',
         tags: scopeMode === 'custom' ? values.allowedTags : [],
         // Ensure we send arrays even if empty when in custom mode
         allowedTags: scopeMode === 'custom' ? values.allowedTags : [],
         deniedTags: scopeMode === 'custom' ? values.deniedTags : [],
         isTemporary,
         expiresAt: isTemporary && values.expiresAt ? values.expiresAt.toISOString() : undefined,
         temporaryReason: isTemporary ? values.temporaryReason : undefined
      };

      await addUser(newUser, currentUser);
      message.success('Invitación enviada correctamente');
      navigate('/usuarios');
    } catch (error: any) {
      message.error(error.message);
    }
  };

  return (
    <ModuleFormPage
      title="Invitar Nuevo Usuario"
      onCancel={() => navigate('/usuarios')}
      onSave={handleSubmit}
      saveLabel="Enviar Invitación"
      noContainer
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
        <ConfigCard title="Información General">
          <ConfigRow gutter={24}>
            <ConfigCol span={12}>
              <Form.Item 
                name="email" 
                label={<FormLabel label="Correo Electrónico" style={{ marginBottom: 0 }} />}
                rules={[
                  { required: true, message: 'El correo es requerido' },
                  { type: 'email', message: 'Ingrese un correo válido' }
                ]}
              >
                <Input prefix={<MailOutlined style={{ color: '#bfbfbf' }} />} placeholder="juan.perez@empresa.com" size="large" />
              </Form.Item>
            </ConfigCol>
            <ConfigCol span={12}>
              <Form.Item name="description" label={<FormLabel label="Descripción / Cargo" style={{ marginBottom: 0 }} />}>
                <Input size="large" placeholder="Ej. Supervisor de turno nocturno..." />
              </Form.Item>
            </ConfigCol>
          </ConfigRow>
        </ConfigCard>

        {/* 2. Sistema (Perfil) */}
        <ConfigCard title="Sistema y Permisos">
          <ConfigRow gutter={24}>
            <ConfigCol span={12}>
              <Form.Item 
                name="profileId" 
                label={<FormLabel label="Perfil de Acceso" style={{ marginBottom: 0 }} />}
                rules={[{ required: true }]}
                extra="Define qué acciones puede realizar el usuario (Crear, Editar, Ver)."
              >
                <Select 
                  size="large" 
                  placeholder="Seleccione un perfil"
                  onChange={(val) => setSelectedProfile(val)}
                >
                  <Select.OptGroup label="Sistema">
                    {activeProfiles.filter(p => p.type === 'system').map(p => {
                      const isDisabled = !canAssignProfile(p.id, currentUser);
                      return (
                        <Option key={p.id} value={p.id} disabled={isDisabled}>
                           {isDisabled ? (
                             <Tooltip title="Solo un Administrador puede asignar este perfil">
                               {p.name}
                             </Tooltip>
                           ) : p.name}
                        </Option>
                      );
                    })}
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
            </ConfigCol>
          </ConfigRow>
        </ConfigCard>

        {/* 3. Control de Acceso */}
        <ConfigCard title="Control de Acceso">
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
                        <span style={{ fontWeight: 600 }}>Acceso permitido a:</span>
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
                        <span style={{ fontWeight: 600 }}>Acceso restringido a:</span>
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
        </ConfigCard>

        {/* 4. Acceso Temporal */}
        <ConfigCard 
          title={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ClockCircleOutlined style={{ color: '#1890ff' }} />
                <span>Acceso Temporal <Text type="secondary" style={{ fontWeight: 'normal', fontSize: '14px' }}>(opcional)</Text></span>
              </div>
              <Switch 
                checked={isTemporary} 
                onChange={(checked) => {
                  setIsTemporary(checked);
                  if (!checked) {
                    form.setFieldValue('expiresAt', undefined);
                    form.setFieldValue('temporaryReason', undefined);
                  }
                }}
              />
            </div>
          }
        >
          {isTemporary ? (
            <div style={{ 
              background: '#f0f5ff', 
              padding: 24, 
              borderRadius: 8, 
              border: '1px solid #adc6ff' 
            }}>
              {isAdminProfile && (
                <Alert
                  type="error"
                  showIcon
                  message="No se permite acceso temporal para Administradores"
                  description="Por seguridad, los usuarios con perfil Administrador no pueden tener acceso temporal. Seleccione otro perfil o desactive el acceso temporal."
                  style={{ marginBottom: 16 }}
                />
              )}

              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item label="Duración">
                    <Select 
                      size="large"
                      value={duration}
                      onChange={(val) => setDuration(val)}
                      options={durationOptions}
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    name="expiresAt" 
                    label="Expira el"
                    rules={[{ required: isTemporary, message: 'La fecha de expiración es requerida' }]}
                  >
                    <DatePicker 
                      showTime 
                      size="large"
                      style={{ width: '100%' }}
                      format="DD/MM/YYYY HH:mm"
                      disabled={duration !== 'custom'}
                      placeholder="Seleccionar fecha y hora"
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item 
                    name="temporaryReason" 
                    label="Motivo (opcional)"
                  >
                    <TextArea 
                      rows={2} 
                      placeholder="Ej. Soporte técnico / Ticket #1234 / Auditoría externa..." 
                    />
                  </Form.Item>
                </Col>
              </Row>

              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <InfoCircleOutlined style={{ color: '#1890ff', marginTop: 3 }} />
                <Text type="secondary" style={{ fontSize: 13 }}>
                  El acceso se revoca automáticamente al vencer. El usuario podrá ver la fecha de expiración en su perfil.
                </Text>
              </div>
            </div>
          ) : (
            <Text type="secondary">Active esta opción para otorgar acceso temporal al usuario.</Text>
          )}
        </ConfigCard>
      </Form>
    </ModuleFormPage>
  );
};

export default UserInvite;
