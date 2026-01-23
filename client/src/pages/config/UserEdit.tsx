import React, { useState, useEffect } from 'react';
import { 
  Form, Input, Button, Select, Row, Col, Typography, 
  message, Tooltip, Modal, Spin
} from 'antd';
import { 
  MailOutlined
} from '@ant-design/icons';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ModuleFormPage } from '../../components/common/ModuleComponents';
import { INITIAL_DATA } from '../../lib/mockData';
import { useProfileStore } from '../../lib/profileStore';
import { useAuth } from '../../lib/authContext';
import { canAssignProfile } from '../../lib/authUtils';
import { ProfilePermissionsLayout, generateDefaultPermissions } from '../../components/config/ProfilePermissions';
import { 
  ConfigCard, ConfigRow, ConfigCol, FormLabel 
} from '../../components/common/ConfigComponents';
import { AccessControlForm, AccessControlFormState } from '../../components/config/AccessControlForm';
import { NewAccessRuleModal } from '../../components/config/NewAccessRuleModal';
import { useABTest } from '../../lib/abTestContext';
import { usersAPI } from '../../lib/api';

const { Text } = Typography;

const UserEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isReactivation = searchParams.get('reactivate') === 'true';
  const queryClient = useQueryClient();
  const { flow } = useABTest();
  
  const profiles = useProfileStore((state) => state.profiles);
  const { currentUser } = useAuth();
  
  const activeProfiles = profiles.filter(p => p.status === 'active' && p.id !== 'sys-owner');
  
  // Fetch user from API
  const { data: user, isLoading } = useQuery({
    queryKey: ['user', id],
    queryFn: () => usersAPI.get(id!),
    enabled: !!id
  });

  // Update mutation
  const updateUserMutation = useMutation({
    mutationFn: (updates: any) => usersAPI.update(id!, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', id] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    }
  });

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

  const [selectedProfile, setSelectedProfile] = useState<string>('');

  // State for Profile Detail Modal
  const [isProfileDetailModalOpen, setIsProfileDetailModalOpen] = useState(false);
  const [selectedProfileDetail, setSelectedProfileDetail] = useState<any>(null);
  
  // State for New Access Rule Modal
  const [isNewRuleModalOpen, setIsNewRuleModalOpen] = useState(false);
  
  
  // Initialize state when user loads
  useEffect(() => {
    if (user) {
      setSelectedProfile(user.profileId);
      
      const isRestricted = user.visibilityScope === 'restricted';
      let initialModules: any[];
      if (user.moduleAccessConfig && Array.isArray(user.moduleAccessConfig) && user.moduleAccessConfig.length > 0) {
        initialModules = user.moduleAccessConfig.map((m: any, idx: number) => ({
          id: String(idx + 1),
          moduleKey: m.moduleKey,
          tags: m.tags || [],
          records: m.records || [],
          accessType: m.accessType || ((m.tags && m.tags.length > 0) || (m.records && m.records.length > 0) ? 'limited' : 'all')
        }));
      } else if (isRestricted && user.tags && Array.isArray(user.tags) && user.tags.length > 0) {
        // Legacy fallback: map old tags format to units module
        initialModules = [{ id: '1', moduleKey: 'units', tags: user.tags, records: [], accessType: 'limited' }];
      } else {
        initialModules = [{ id: '1', moduleKey: null, tags: [], records: [], accessType: 'all' }];
      }
      
      // Try to find matching access rule based on user's tags
      let matchingRuleId: string | null = null;
      if (isRestricted && user.tags && Array.isArray(user.tags) && user.tags.length > 0) {
        const matchingScope = INITIAL_DATA.scopes.find(s => 
          s.strategy === 'inclusion' && 
          s.tags.some(t => user.tags.includes(t))
        );
        if (matchingScope) {
          matchingRuleId = matchingScope.id;
        }
      }
      
      setAccessConfig({
        enabled: isRestricted,
        mode: matchingRuleId ? 'rules' : 'custom',
        selectedRuleIds: matchingRuleId ? [matchingRuleId] : [],
        selectedRestrictionRuleIds: [],
        limitType: 'allow',
        modules: initialModules,
        customRestrictions: [],
        saveAsRule: false,
        newRuleName: '',
        newRuleDescription: ''
      });
    }
  }, [user]);

  const handleOpenProfileDetail = () => {
    const profile = activeProfiles.find(p => p.id === selectedProfile);
    if (profile) {
      let displayPermissions = profile.permissions;

      if (Array.isArray(profile.permissions) || !profile.permissions || Object.keys(profile.permissions).length === 0) {
        const levelMap: Record<string, 'admin' | 'config' | 'operator' | 'auditor' | 'owner'> = {
          'sys-owner': 'owner',
          'sys-admin': 'admin',
          'sys-config': 'config',
          'sys-operator': 'operator',
          'sys-auditor': 'auditor'
        };
        
        const level = levelMap[profile.id];
        
        if (level) {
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
    // Map new config structure to legacy 'tags' for compatibility
    let mappedTags: string[] = [];
    
    if (accessConfig.enabled) {
      if (accessConfig.mode === 'rules' && accessConfig.selectedRuleIds.length > 0) {
        const rules = INITIAL_DATA.scopes.filter(s => accessConfig.selectedRuleIds.includes(s.id));
        mappedTags = rules.flatMap(r => r.tags);
      } else {
        mappedTags = accessConfig.modules.flatMap(m => m.tags);
      }
    }

    try {
      const updates: any = {
        profileId: selectedProfile,
        visibilityScope: accessConfig.enabled ? 'restricted' : 'full',
        tags: mappedTags,
        moduleAccessConfig: accessConfig.modules
      };

      // If reactivating, also set status to active
      if (isReactivation) {
        updates.status = 'active';
      }

      await updateUserMutation.mutateAsync(updates);

      message.success(isReactivation ? 'Usuario reactivado correctamente' : 'Usuario actualizado correctamente');
      navigate(`/usuarios/${id}`);
    } catch (error: any) {
      message.error(error.message || 'Error al actualizar usuario');
    }
  };

  if (isLoading || !user) {
    return (
      <div style={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  const isAdminProfile = selectedProfile === 'sys-admin';

  return (
    <ModuleFormPage
      title={isReactivation ? "Reactivar Usuario" : "Editar Usuario"}
      onCancel={() => navigate(`/usuarios/${id}`)}
      onSave={handleSubmit}
      saveLabel={isReactivation ? "Reactivar Usuario" : "Guardar Cambios"}
      noContainer
    >
      <Form layout="vertical">
        {/* 1. Información General */}
        <ConfigCard title="Información General" headStyle={{ borderBottom: 0 }} bodyStyle={{ paddingTop: 0, paddingBottom: 12 }}>
          <ConfigRow gutter={24}>
            <ConfigCol span={12}>
              <FormLabel label="Correo Electrónico" style={{ marginBottom: 0 }} />
              <div style={{ 
                padding: '8px 12px', 
                background: '#f5f5f5', 
                borderRadius: 6, 
                color: '#8c8c8c',
                fontSize: 14,
                marginTop: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                height: 40
              }}>
                <MailOutlined style={{ color: '#bfbfbf' }} />
                {user.email}
              </div>
            </ConfigCol>
            <ConfigCol span={12}>
              <Form.Item 
                label={<FormLabel label="Seleccionar Perfil" style={{ marginBottom: 0 }} />}
                style={{ marginBottom: 12 }}
              >
                <div style={{ display: 'flex', gap: 8 }}>
                  <Select 
                    size="large" 
                    value={selectedProfile}
                    onChange={(val) => setSelectedProfile(val)}
                    style={{ flex: 1 }}
                    optionLabelProp="label"
                  >
                    <Select.OptGroup label="Sistema">
                      {activeProfiles.filter(p => p.type === 'system').map(p => {
                        const isDisabled = !canAssignProfile(p.id, currentUser);
                        return (
                          <Select.Option key={p.id} value={p.id} disabled={isDisabled} label={p.name}>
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
                          </Select.Option>
                        );
                      })}
                    </Select.OptGroup>
                    {activeProfiles.filter(p => p.type === 'custom').length > 0 && (
                      <Select.OptGroup label="Personalizados">
                        {activeProfiles.filter(p => p.type === 'custom').map(p => (
                          <Select.Option key={p.id} value={p.id} label={p.name}>
                            <div style={{ display: 'flex', flexDirection: 'column', padding: '4px 0' }}>
                              <span style={{ fontWeight: 500 }}>{p.name}</span>
                              <span style={{ fontSize: 12, color: '#8c8c8c', lineHeight: '1.2' }}>{p.description}</span>
                            </div>
                          </Select.Option>
                        ))}
                      </Select.OptGroup>
                    )}
                  </Select>
                  <Button onClick={handleOpenProfileDetail} size="large">Ver permisos</Button>
                </div>
              </Form.Item>
            </ConfigCol>
          </ConfigRow>
        </ConfigCard>

        {/* 2. Control de Acceso */}
        <ConfigCard 
          title="Control de Acceso"
          headStyle={{ borderBottom: 0 }}
          bodyStyle={{ paddingTop: 0 }}
        >
          <AccessControlForm 
            key={`access-${user?.id}-${user?.visibilityScope}`}
            initialState={accessConfig}
            onChange={setAccessConfig}
            showMainControl={true}
            showRestrictions={false}
            profileId={selectedProfile}
            hideCreateNewRule={false}
            onCreateNewRule={() => setIsNewRuleModalOpen(true)}
          />
        </ConfigCard>

        {/* 3. Restricciones - Hidden in Flow B */}
        {flow === 'A' && (
          <ConfigCard 
            bodyStyle={{ paddingTop: 24, paddingBottom: 24 }}
          >
            <AccessControlForm 
              key={`restrictions-${user?.id}-${user?.visibilityScope}`}
              initialState={accessConfig}
              onChange={setAccessConfig}
              showMainControl={false}
              showRestrictions={true}
            />
          </ConfigCard>
        )}
      </Form>

      {/* Profile Detail Modal */}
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

export default UserEdit;
