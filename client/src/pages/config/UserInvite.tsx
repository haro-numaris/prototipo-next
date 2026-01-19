import React, { useState, useEffect } from 'react';
import { 
  Form, Input, Button, Select, Radio, Row, Col, Typography, 
  Divider, Space, Tag, Alert, Switch, DatePicker, message, Tooltip, Modal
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
import { ProfilePermissionsLayout, generateDefaultPermissions } from '../../components/config/ProfilePermissions';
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

  // State for Profile Detail Modal
  const [isProfileDetailModalOpen, setIsProfileDetailModalOpen] = useState(false);
  const [selectedProfileDetail, setSelectedProfileDetail] = useState<any>(null);

  const isAdminProfile = selectedProfile === 'sys-admin';

  const handleOpenProfileDetail = () => {
    const profile = activeProfiles.find(p => p.id === selectedProfile);
    if (profile) {
      let displayPermissions = profile.permissions;

      // Check if permissions are in the old array format or empty (mock data)
      // and convert/generate them for the display component
      if (Array.isArray(profile.permissions) || !profile.permissions || Object.keys(profile.permissions).length === 0) {
        
        // Map system profile IDs to permission levels
        const levelMap: Record<string, 'admin' | 'config' | 'operator' | 'auditor' | 'owner'> = {
          'sys-owner': 'owner',
          'sys-admin': 'admin',
          'sys-config': 'config',
          'sys-operator': 'operator',
          'sys-auditor': 'auditor'
        };
        
        const level = levelMap[profile.id];
        
        if (level) {
          // Generate full permissions object for system profiles
          displayPermissions = generateDefaultPermissions(level);
        } else {
           displayPermissions = generateDefaultPermissions('empty');
        }
      }

      setSelectedProfileDetail({
        ...profile,
        permissions: displayPermissions
      });
      setIsProfileDetailModalOpen(true);
    }
  };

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
                label={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 12 }}>
                    <FormLabel label="Seleccionar Perfil" style={{ marginBottom: 0 }} />
                    <a onClick={handleOpenProfileDetail} style={{ fontSize: 13, fontWeight: 400 }}>Ver detalle</a>
                  </div>
                }
                style={{ marginBottom: 12 }}
                rules={[{ required: true }]}
              >
                <Select 
                  size="large" 
                  placeholder="Seleccione un perfil"
                  onChange={(val) => setSelectedProfile(val)}
                  optionLabelProp="label"
                >
                  <Select.OptGroup label="Sistema">
                    {activeProfiles.filter(p => p.type === 'system').map(p => {
                      const isDisabled = !canAssignProfile(p.id, currentUser);
                      return (
                        <Option key={p.id} value={p.id} disabled={isDisabled} label={p.name}>
                           {isDisabled ? (
                             <Tooltip title="Solo un Administrador puede asignar este perfil">
                               <div style={{ display: 'flex', flexDirection: 'column', padding: '4px 0' }}>
                                 <span style={{ fontWeight: 500 }}>{p.name}</span>
                                 <span style={{ fontSize: 12, color: '#8c8c8c', lineHeight: '1.2' }}>{p.description}</span>
                               </div>
                             </Tooltip>
                           ) : (
                             <div style={{ display: 'flex', flexDirection: 'column', padding: '4px 0' }}>
                               <span style={{ fontWeight: 500 }}>{p.name}</span>
                               <span style={{ fontSize: 12, color: '#8c8c8c', lineHeight: '1.2' }}>{p.description}</span>
                             </div>
                           )}
                        </Option>
                      );
                    })}
                  </Select.OptGroup>
                  {activeProfiles.filter(p => p.type === 'custom').length > 0 && (
                    <Select.OptGroup label="Personalizados">
                      {activeProfiles.filter(p => p.type === 'custom').map(p => (
                        <Option key={p.id} value={p.id} label={p.name}>
                          <div style={{ display: 'flex', flexDirection: 'column', padding: '4px 0' }}>
                            <span style={{ fontWeight: 500 }}>{p.name}</span>
                            <span style={{ fontSize: 12, color: '#8c8c8c', lineHeight: '1.2' }}>{p.description}</span>
                          </div>
                        </Option>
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
          bodyStyle={{ paddingTop: 0, marginTop: -12 }}
          title={
            <div 
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
              onClick={() => setScopeMode(scopeMode === 'custom' ? 'full' : 'custom')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>Limitar acceso</span>
              </div>
              <Switch  
                checked={scopeMode === 'custom'} 
                onChange={(checked) => setScopeMode(checked ? 'custom' : 'full')}
                onClick={(checked, e) => e.stopPropagation()} 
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
                    help="Selecciona las reglas de acceso que delimitan lo que puede ver este usuario."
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
                      optionLabelProp="label"
                      tagRender={(props) => (
                        <Tag color="success" closable={props.closable} onClose={props.onClose} style={{ marginRight: 3 }}>
                          {props.label}
                        </Tag>
                      )}
                    >
                      {INITIAL_DATA.tags.filter(t => {
                        const scope = INITIAL_DATA.scopes.find(s => s.tags.includes(t));
                        return scope && scope.strategy === 'inclusion';
                      }).map(t => {
                        const scope = INITIAL_DATA.scopes.find(s => s.tags.includes(t))!;
                        return (
                          <Option key={t} value={t} label={t}>
                            <div style={{ display: 'flex', flexDirection: 'column', padding: '4px 0' }}>
                              <span style={{ fontWeight: 500 }}>{t}</span>
                              <span style={{ fontSize: 12, color: '#8c8c8c', lineHeight: '1.2' }}>{scope.description}</span>
                            </div>
                          </Option>
                        );
                      })}
                    </Select>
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
                      optionLabelProp="label"
                      tagRender={(props) => (
                        <Tag color="error" closable={props.closable} onClose={props.onClose} style={{ marginRight: 3 }}>
                          {props.label}
                        </Tag>
                      )}
                    >
                      {INITIAL_DATA.tags.filter(t => {
                        const scope = INITIAL_DATA.scopes.find(s => s.tags.includes(t));
                        return scope && scope.strategy === 'exclusion';
                      }).map(t => {
                        const scope = INITIAL_DATA.scopes.find(s => s.tags.includes(t))!;
                        return (
                          <Option key={t} value={t} label={t}>
                            <div style={{ display: 'flex', flexDirection: 'column', padding: '4px 0' }}>
                              <span style={{ fontWeight: 500 }}>{t}</span>
                              <span style={{ fontSize: 12, color: '#8c8c8c', lineHeight: '1.2' }}>{scope.description}</span>
                            </div>
                          </Option>
                        );
                      })}
                    </Select>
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
      <Modal
        title={`Detalle de perfil ${selectedProfileDetail?.name || ''}`}
        open={isProfileDetailModalOpen}
        onCancel={() => setIsProfileDetailModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsProfileDetailModalOpen(false)}>
            Cerrar
          </Button>
        ]}
        width={800}
        style={{ top: 20 }}
        bodyStyle={{ maxHeight: '80vh', overflowY: 'auto' }}
      >
        {selectedProfileDetail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ padding: '0 16px' }}>
               <Row gutter={[16, 16]}>
                 <Col span={24}>
                   <Text type="secondary" style={{ fontSize: 12 }}>Descripción</Text>
                   <Text style={{ display: 'block' }}>{selectedProfileDetail.description || 'Sin descripción'}</Text>
                 </Col>
               </Row>
            </div>

            <div>
              <ProfilePermissionsLayout 
                permissions={selectedProfileDetail.permissions} 
                readOnly={true} 
              />
            </div>
          </div>
        )}
      </Modal>
    </ModuleFormPage>
  );
};

export default UserInvite;
