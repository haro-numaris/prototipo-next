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
import { AccessControlForm, AccessControlFormState } from '../../components/config/AccessControlForm';
import { useABTest } from '../../lib/abTestContext';
import { useScopesStore } from '../../lib/scopesStore';
import { NewAccessRuleModal } from '../../components/config/NewAccessRuleModal';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const UserInvite: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const { flow } = useABTest();
  
  const profiles = useProfileStore((state) => state.profiles);
  const { addUser } = useUsersStore();
  const { currentUser } = useAuth();
  
  const activeProfiles = profiles.filter(p => p.status === 'active' && p.id !== 'sys-owner');
  
  const [accessConfig, setAccessConfig] = useState<AccessControlFormState>({
    enabled: false,
    mode: 'custom',
    selectedRuleIds: [],
    selectedRestrictionRuleIds: [],
    limitType: 'allow',
    modules: [{ id: '1', moduleKey: null, tags: [], records: [] }],
    customRestrictions: [],
    saveAsRule: false,
    newRuleName: '',
    newRuleDescription: ''
  });

  const [selectedProfile, setSelectedProfile] = useState<string>('sys-operator');

  // State for Profile Detail Modal
  const [isProfileDetailModalOpen, setIsProfileDetailModalOpen] = useState(false);
  const [selectedProfileDetail, setSelectedProfileDetail] = useState<any>(null);

  // State for New Access Rule Modal
  const [isNewRuleModalOpen, setIsNewRuleModalOpen] = useState(false);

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
      
      // Map new config structure to legacy 'tags' for compatibility with mock backend
      // In a real app, we would save the full accessConfig structure
      let mappedTags: string[] = [];
      
      if (accessConfig.enabled) {
          if (accessConfig.mode === 'rules' && accessConfig.selectedRuleIds.length > 0) {
             // Find rule tags
             const rules = INITIAL_DATA.scopes.filter(s => accessConfig.selectedRuleIds.includes(s.id));
             mappedTags = rules.flatMap(r => r.tags);
          } else {
             // Collect all tags from modules
             mappedTags = accessConfig.modules.flatMap(m => m.tags);
          }
      }

      const newUser = {
         ...values,
         status: 'pending',
         lastAccess: new Date().toISOString(),
         visibilityScope: accessConfig.enabled ? 'restricted' : 'full',
         tags: mappedTags, 
         // Legacy structure - in real implementation these fields would store the granular config
         allowedTags: mappedTags,
         deniedTags: [], // Simplified for mock
         accessConfig: accessConfig // Save the full config to persist state in this mockup session if we were using a real store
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
                label={<FormLabel label="Seleccionar Perfil" style={{ marginBottom: 0 }} />}
                style={{ marginBottom: 12 }}
                required
              >
                <div style={{ display: 'flex', gap: 8 }}>
                  <Form.Item 
                    name="profileId"
                    noStyle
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
                  <Button onClick={handleOpenProfileDetail} size="large">Ver permisos</Button>
                </div>
              </Form.Item>
            </ConfigCol>
          </ConfigRow>
        </ConfigCard>

        {/* 3. Control de Acceso */}
        <ConfigCard 
          title="Control de Acceso"
          headStyle={{ borderBottom: 0 }}
          bodyStyle={{ paddingTop: 0 }}
        >
          <AccessControlForm 
            initialState={accessConfig}
            onChange={setAccessConfig}
            showMainControl={true}
            showRestrictions={false}
            profileId={selectedProfile}
            onCreateNewRule={() => setIsNewRuleModalOpen(true)}
          />
        </ConfigCard>

        {/* 4. Restricciones - Hidden in Flow B */}
        {flow === 'A' && (
        <ConfigCard 
          bodyStyle={{ paddingTop: 24, paddingBottom: 24 }}
        >
          <AccessControlForm 
            initialState={accessConfig}
            onChange={setAccessConfig}
            showMainControl={false}
            showRestrictions={true}
          />
        </ConfigCard>
        )}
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
            <div>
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

      <NewAccessRuleModal
        open={isNewRuleModalOpen}
        onClose={() => setIsNewRuleModalOpen(false)}
        onSuccess={(ruleId) => {
          setAccessConfig(prev => ({
            ...prev,
            enabled: true,
            mode: 'rules',
            selectedRuleIds: [ruleId]
          }));
        }}
      />
    </ModuleFormPage>
  );
};

export default UserInvite;
