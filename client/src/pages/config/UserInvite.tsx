import React, { useState, useEffect } from 'react';
import { 
  Form, Input, Button, Select, Radio, Row, Col, Typography, 
  Divider, Space, Tag, Alert, Switch, DatePicker, message, Tooltip
} from 'antd';
import { 
  UserOutlined, MailOutlined, EyeOutlined, 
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
  const [selectedProfile, setSelectedProfile] = useState<string>('sys-operator');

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
        <ConfigCard title="Información General" headStyle={{ borderBottom: 0 }} bodyStyle={{ paddingTop: 0, paddingBottom: 12 }}>
          <ConfigRow gutter={24}>
            <ConfigCol span={12}>
              <Form.Item 
                name="email" 
                label={<FormLabel label="Correo Electrónico" style={{ marginBottom: 0 }} />}
                style={{ marginBottom: 12 }}
                rules={[
                  { required: true, message: 'El correo es requerido' },
                  { type: 'email', message: 'Ingrese un correo válido' }
                ]}
              >
                <Input prefix={<MailOutlined style={{ color: '#bfbfbf' }} />} placeholder="juan.perez@empresa.com" size="large" />
              </Form.Item>
            </ConfigCol>
            <ConfigCol span={12}>
              <Form.Item 
                name="profileId" 
                label={<FormLabel label="Seleccionar Perfil" style={{ marginBottom: 0 }} />}
                style={{ marginBottom: 12 }}
                rules={[{ required: true }]}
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
        <ConfigCard 
          headStyle={{ borderBottom: 0 }}
          bodyStyle={{ paddingTop: 0 }}
          title={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>Acceso controlado</span>
              </div>
              <Switch  
                checked={scopeMode === 'custom'} 
                onChange={(checked) => setScopeMode(checked ? 'custom' : 'full')} 
              />
            </div>
          }
        >
          <Text type="secondary" style={{ display: 'block', marginBottom: scopeMode === 'custom' ? 24 : 0 }}>
             <EyeOutlined style={{ marginRight: 8 }} />
            Por default este usuario puede ver todos los registros disponibles conforme a su perfil.
          </Text>

          {/* Conditional Logic Phrase Container */}
          {scopeMode === 'custom' && (
            <>
              <Row gutter={24}>
                {/* Campo 1: Inclusión */}
                <Col span={12}>
                  <Form.Item 
                    name="allowedTags"
                    label={<span style={{ fontWeight: 600 }}>Acceso permitido a:</span>}
                    help="Etiquetas que definen el acceso base del usuario."
                  >
                    <Select 
                      mode="multiple" 
                      placeholder={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <CheckCircleOutlined style={{ color: '#52c41a' }} />
                          <span>Ej. Zona Norte, Flota Walmart...</span>
                        </div>
                      }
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
                <Col span={12}>
                  <Form.Item 
                    name="deniedTags"
                    label={<span style={{ fontWeight: 600 }}>Acceso restringido a:</span>}
                  >
                    <Select 
                      mode="multiple" 
                      status="error"
                      placeholder={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <StopOutlined style={{ color: '#ff4d4f' }} />
                          <span>Ej. Vehículos en Taller, Zona Riesgo...</span>
                        </div>
                      }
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
            </>
          )}
        </ConfigCard>
      </Form>
    </ModuleFormPage>
  );
};

export default UserInvite;
