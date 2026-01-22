import React, { useState, useMemo } from 'react';
import { 
  Typography, Button, Card, Row, Col, Avatar, Tag, Modal, Select, Space, message, Dropdown, MenuProps, Tooltip, Alert, Divider, Spin
} from 'antd';
import { 
  EditOutlined, StopOutlined, UserOutlined, GlobalOutlined, InfoCircleOutlined, MoreOutlined, DeleteOutlined, CheckCircleOutlined, MinusCircleOutlined, SwapOutlined, PauseCircleOutlined, WarningOutlined,
  CarOutlined, ApiOutlined, EnvironmentOutlined, BellOutlined, FileTextOutlined, CodeOutlined, RocketOutlined, PlusOutlined, CloseOutlined, ExclamationCircleOutlined
} from '@ant-design/icons';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../lib/authContext';
import { INITIAL_DATA, MODULES } from '../../lib/mockData';
import { ModulePageHeader } from '../../components/common/ModuleComponents';
import { usersAPI, profilesAPI } from '../../lib/api';
import { AccessControlForm, AccessControlFormState } from '../../components/config/AccessControlForm';
import { ProfilePermissionsLayout, generateDefaultPermissions } from '../../components/config/ProfilePermissions';
import { useABTest } from '../../lib/abTestContext';
import { useProfileStore } from '../../lib/profileStore';
import { canAssignProfile } from '../../lib/authUtils';
import { 
  ConfigCard, ConfigRow, ConfigCol, FormLabel 
} from '../../components/common/ConfigComponents';

const { Title, Text } = Typography;

// Mock records for mapping keys to names
const MOCK_RECORDS: Record<string, string> = {
  '1': 'Unidad 001 - Freightliner',
  '2': 'Unidad 002 - Kenworth',
  '3': 'Unidad 003 - Volvo',
  '4': 'Almacén Central',
  '5': 'Centro de Distribución Norte',
  '6': 'Sensor de Temperatura A1',
};

const getRecordNames = (recordKeys: string[]): string => {
  return recordKeys.map(key => MOCK_RECORDS[key] || key).join(', ');
};

const UserDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { currentUser } = useAuth();
  const { flow } = useABTest();
  
  // Fetch user from API
  const { data: user, isLoading, error } = useQuery({
    queryKey: ['user', id],
    queryFn: () => usersAPI.get(id!),
    enabled: !!id
  });

  // Mutations
  const updateUserMutation = useMutation({
    mutationFn: (updates: any) => usersAPI.update(id!, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', id] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (error: any) => {
      message.error(error.message || 'Error al actualizar usuario');
    }
  });

  const deleteUserMutation = useMutation({
    mutationFn: () => usersAPI.delete(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      message.success('Usuario eliminado');
      navigate('/usuarios');
    },
    onError: (error: any) => {
      message.error(error.message || 'Error al eliminar usuario');
    }
  });

  // State for Change Profile Modal
  const [isChangeProfileModalOpen, setIsChangeProfileModalOpen] = useState(false);
  const [selectedNewProfileId, setSelectedNewProfileId] = useState<string>('');
  const activeProfiles = INITIAL_DATA.profiles.filter(p => p.status === 'active' && p.id !== 'sys-owner');

  // State for Profile Detail Modal
  const [isProfileDetailModalOpen, setIsProfileDetailModalOpen] = useState(false);
  const [selectedProfileDetail, setSelectedProfileDetail] = useState<any>(null);

  // State for access control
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
  const [isScopeModalOpen, setIsScopeModalOpen] = useState(false);

  // State for restrictions modal
  const [isRestrictionsModalOpen, setIsRestrictionsModalOpen] = useState(false);
  const [restrictionsConfig, setRestrictionsConfig] = useState<AccessControlFormState>({
    enabled: true,
    mode: 'custom',
    selectedRuleIds: [],
    selectedRestrictionRuleIds: [],
    limitType: 'allow',
    modules: [],
    customRestrictions: [],
    saveAsRule: false,
    newRuleName: '',
    newRuleDescription: ''
  });

  // State for edit user modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editProfileId, setEditProfileId] = useState<string>('');
  const [editAccessConfig, setEditAccessConfig] = useState<AccessControlFormState>({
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

  // Update selectedNewProfileId when user changes
  React.useEffect(() => {
    if (user) {
      setSelectedNewProfileId(user.profileId);
    }
  }, [user]);

  // Update access config when user loads
  React.useEffect(() => {
    if (user) {
      const isRestricted = user.visibilityScope === 'restricted';
      let initialModules: any[];
      if (user.moduleAccessConfig && user.moduleAccessConfig.length > 0) {
        initialModules = user.moduleAccessConfig.map((m: any, idx: number) => ({
          id: String(idx + 1),
          moduleKey: m.moduleKey,
          tags: m.tags,
          records: m.records
        }));
      } else if (isRestricted && user.tags.length > 0) {
        initialModules = [{ id: '1', moduleKey: 'units', tags: user.tags, records: [] }];
      } else {
        initialModules = [{ id: '1', moduleKey: null, tags: [], records: [] }];
      }
      setAccessConfig({
        enabled: isRestricted,
        mode: 'custom',
        selectedRuleIds: [],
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

  // Calculate profile and permissions
  const profile = user ? INITIAL_DATA.profiles.find(p => p.id === user.profileId) : null;
  
  const profilePermissions = useMemo(() => {
    if (!profile) return {};
    
    if (Array.isArray(profile.permissions) || !profile.permissions || Object.keys(profile.permissions).length === 0) {
        const levelMap: Record<string, 'admin' | 'config' | 'operator' | 'auditor'> = {
          'sys-owner': 'admin',
          'sys-admin': 'admin',
          'sys-config': 'config',
          'sys-operator': 'operator',
          'sys-auditor': 'auditor'
        };
        
        const level = levelMap[profile.id];
        
        if (level) {
          return generateDefaultPermissions(level);
        }
        return generateDefaultPermissions('empty');
    }
    return profile.permissions;
  }, [profile]);

  // Early return for loading
  if (isLoading) {
    return (
      <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  // Early return for error or no user
  if (error || !user) {
    return (
      <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <Text type="danger">Error al cargar usuario</Text>
        <Button onClick={() => navigate('/usuarios')} style={{ marginTop: 16 }}>Volver</Button>
      </div>
    );
  }

  const handleChangeProfile = () => {
    updateUserMutation.mutate({ profileId: selectedNewProfileId });
    message.success('Perfil actualizado correctamente');
    setIsChangeProfileModalOpen(false);
  };

  const handleOpenProfileDetail = () => {
    if (profile) {
      let displayPermissions: any = profile.permissions;

      // Check if permissions are in the old array format or empty (mock data)
      // and convert/generate them for the display component
      if (Array.isArray(profile.permissions) || !profile.permissions || Object.keys(profile.permissions).length === 0) {
        
        // Map system profile IDs to permission levels
        const levelMap: Record<string, 'admin' | 'config' | 'operator' | 'auditor'> = {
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

  // Reset form state when modal opens
  const openScopeModal = () => {
      const isRestricted = user.visibilityScope === 'restricted';
      let initialModules: any[];
      if (user.moduleAccessConfig && user.moduleAccessConfig.length > 0) {
        initialModules = user.moduleAccessConfig.map((m: any, idx: number) => ({
          id: String(idx + 1),
          moduleKey: m.moduleKey,
          tags: m.tags,
          records: m.records
        }));
      } else if (isRestricted && user.tags.length > 0) {
        initialModules = [{ id: '1', moduleKey: 'units', tags: user.tags, records: [] }];
      } else {
        initialModules = [{ id: '1', moduleKey: null, tags: [], records: [] }];
      }
      setAccessConfig({
        enabled: isRestricted,
        mode: 'custom',
        selectedRuleIds: [],
        selectedRestrictionRuleIds: [],
        limitType: 'allow',
        modules: initialModules,
        customRestrictions: [],
        saveAsRule: false,
        newRuleName: '',
        newRuleDescription: ''
      });
      setIsScopeModalOpen(true);
  };

  const handleSaveScope = () => {
    if (accessConfig.enabled && accessConfig.mode === 'custom') {
        const hasLimits = accessConfig.modules.some(m => 
            (m.tags && m.tags.length > 0) || (m.records && m.records.length > 0)
        );
        
        if (!hasLimits) {
            message.error('Debes definir al menos un límite en algún módulo para guardar el acceso personalizado.');
            return;
        }
    }

    // Map form state back to user model (simplified for mock)
    let mappedTags: string[] = [];
    if (accessConfig.enabled) {
        if (accessConfig.mode === 'rules' && accessConfig.selectedRuleIds.length > 0) {
             const rule = INITIAL_DATA.scopes.find(s => s.id === accessConfig.selectedRuleIds[0]);
             if (rule) mappedTags = rule.tags;
        } else {
             mappedTags = accessConfig.modules.flatMap(m => m.tags);
        }
    }

    // Build moduleAccessConfig from form state
    const moduleAccessConfig = accessConfig.modules
        .filter(m => m.moduleKey && ((m.tags && m.tags.length > 0) || (m.records && m.records.length > 0)))
        .map(m => ({
            moduleKey: m.moduleKey!,
            tags: m.tags || [],
            records: m.records || []
        }));

    updateUserMutation.mutate({
        visibilityScope: accessConfig.enabled ? 'restricted' : 'full',
        tags: mappedTags,
        moduleAccessConfig: moduleAccessConfig
    });

    message.success('Control de acceso actualizado');
    setIsScopeModalOpen(false);
  };
  
  // Legacy status helpers for display
  const getAccessStatus = () => {
    const isRestricted = user.visibilityScope === 'restricted';
    const tagCount = user.tags.length;

    if (!isRestricted) {
      return {
        title: 'Global',
        icon: <GlobalOutlined style={{ fontSize: 20, color: '#1867FF' }} />,
        color: '#1867FF',
        subcopy: 'El usuario puede ver todos los registros conforme a los módulos que tiene activos en su perfil.'
      };
    }
    
    // In flow B, show "acceso personalizado" without mentioning rules or "limitado"
    if (flow === 'B') {
      return {
        title: 'Limitado',
        icon: <CheckCircleOutlined style={{ fontSize: 20, color: '#faad14' }} />,
        color: '#faad14',
        subcopy: (
            <span>
                El usuario tiene acceso <Text strong>personalizado</Text>.
            </span>
        )
      };
    }
    
    // In flow C, show "limitado personalizado" without mentioning rules
    if (flow === 'C') {
      return {
        title: 'Limitado',
        icon: <CheckCircleOutlined style={{ fontSize: 20, color: '#faad14' }} />,
        color: '#faad14',
        subcopy: (
            <span>
                El usuario tiene acceso <Text strong>limitado personalizado</Text>.
            </span>
        )
      };
    }
    
    // Simplification for display as we don't store full structure in user object yet
    let ruleName = 'Personalizada';
    const matchingScope = INITIAL_DATA.scopes.find(s => 
        s.strategy === 'inclusion' && 
        s.tags.some(t => user.tags.includes(t))
    );
    
    if (matchingScope) {
        ruleName = matchingScope.name;
    } else if (user.tags.length > 0) {
        ruleName = user.tags[0];
    }

    return {
        title: 'Limitado',
        icon: <CheckCircleOutlined style={{ fontSize: 20, color: '#faad14' }} />,
        color: '#faad14',
        subcopy: (
            <span>
                El usuario tiene acceso limitado por la regla de acceso <Text strong>{ruleName}</Text>.
            </span>
        )
    };
  };

  const status = getAccessStatus();

  // Derive allowed/denied tags for display
  const allowedTagsList: {id: string, name: string}[] = [];
  const deniedTagsList: {id: string, name: string}[] = [];
  
  if (user.visibilityScope === 'restricted') {
      user.tags.forEach((tagName: string) => {
        const scope = INITIAL_DATA.scopes.find(s => s.name === tagName);
        const tag = { id: tagName, name: tagName };
        if (scope?.strategy === 'exclusion') {
          deniedTagsList.push(tag);
        } else {
          allowedTagsList.push(tag);
        }
      });
  }
  
  const conflictTags = allowedTagsList.filter(at => 
    deniedTagsList.some(dt => dt.name === at.name)
  );

  const isOwnerUser = user.profileId === 'sys-owner';

  const moreItems: MenuProps['items'] = user.status === 'pending' 
    ? [
        {
          key: 'cancelInvitation',
          label: 'Cancelar invitación',
          danger: true,
          icon: <CloseOutlined />,
          onClick: () => {
            Modal.confirm({
              title: '¿Cancelar invitación?',
              icon: <ExclamationCircleOutlined />,
              content: `Se cancelará la invitación de "${user.name}". Esta acción no se puede deshacer.`,
              okText: 'Cancelar invitación',
              okButtonProps: { danger: true, style: { color: 'white' } },
              cancelText: 'Volver',
              onOk: () => {
                deleteUserMutation.mutate();
              }
            });
          }
        },
        ]
    : isOwnerUser
    ? []
    : [
        {
          key: 'deactivate',
          label: user.status === 'inactive' ? 'Activar usuario' : 'Desactivar usuario',
          icon: user.status === 'inactive' ? <CheckCircleOutlined /> : <PauseCircleOutlined />,
          onClick: () => {
            if (user.status === 'active') {
              Modal.confirm({
                title: '¿Desactivar usuario?',
                icon: <ExclamationCircleOutlined />,
                content: `El usuario "${user.name}" no podrá acceder al sistema mientras esté desactivado.`,
                okText: 'Desactivar',
                cancelText: 'Cancelar',
                onOk: () => {
                  updateUserMutation.mutate({ status: 'inactive' });
                  message.success('Usuario desactivado');
                }
              });
            } else {
              // Navigate to edit form to confirm profile and access control before reactivating
              navigate(`/usuarios/${user.id}/edit?reactivate=true`);
            }
          }
        },
        {
          type: 'divider',
        },
        {
          key: 'delete',
          label: 'Eliminar',
          danger: true,
          icon: <DeleteOutlined />,
          onClick: () => {
            Modal.confirm({
              title: '¿Eliminar usuario?',
              icon: <ExclamationCircleOutlined />,
              content: `Se eliminará permanentemente a "${user.name}". Esta acción no se puede deshacer.`,
              okText: 'Eliminar',
              okButtonProps: { danger: true, style: { color: 'white' } },
              cancelText: 'Cancelar',
              onOk: () => {
                deleteUserMutation.mutate();
              }
            });
          }
        }
      ];

  const availableLimits = INITIAL_DATA.scopes.filter(s => s.strategy === 'inclusion');
  const availableRestrictions = INITIAL_DATA.scopes.filter(s => s.strategy === 'exclusion');

  const getModuleIcon = (moduleKey: string) => {
    switch (moduleKey) {
      case 'units': return <CarOutlined />;
      case 'devices': return <ApiOutlined />;
      case 'zones': return <EnvironmentOutlined />;
      case 'events': return <BellOutlined />;
      case 'reports': return <FileTextOutlined />;
      case 'rules': return <CodeOutlined />;
      case 'commands': return <RocketOutlined />;
      default: return <InfoCircleOutlined />;
    }
  };

const isOwner = profile?.id === 'sys-owner';

  const openRestrictionsModal = () => {
    if (isOwner) return;
    // ... rest of the function
     // Prepare existing restrictions from user tags
     // Simplified logic: find tags that are exclusions and map them back to form state
     const existingRestrictions: any[] = [];
     
     // Group exclusion tags by potential module or just list them
     // Since we don't have the full original structure, we'll try to reconstruct meaningful restrictions
     // For this mock, if there are denied tags, we create a single restriction entry with them
     if (deniedTagsList.length > 0) {
         existingRestrictions.push({
             id: '1',
             moduleKey: null, // Global or unknown module
             tags: deniedTagsList.map(t => t.name),
             records: []
         });
     } else {
         // Default empty restriction row
         existingRestrictions.push({
             id: Date.now().toString(),
             moduleKey: null,
             tags: [],
             records: []
         });
     }

     setRestrictionsConfig({
         enabled: true,
         mode: 'custom',
         selectedRuleIds: [],
         selectedRestrictionRuleIds: [],
         limitType: 'allow',
         modules: [],
         saveAsRule: false,
         newRuleName: '',
         newRuleDescription: '',
         customRestrictions: existingRestrictions
     });
     setIsRestrictionsModalOpen(true);
  };

  const handleSaveRestrictions = () => {
    // Merge new restrictions with existing allowed tags
    const restrictionTags = restrictionsConfig.customRestrictions?.flatMap(r => r.tags) || [];
    const allowedTags = allowedTagsList.map(t => t.name);
    
    // Combine them (in a real app, we'd manage inclusion/exclusion sets separately and more robustly)
    // Here we just update the user's tags. Note: we need to ensure these tags exist as exclusions in INITIAL_DATA if we want them to persist as such in this mock
    
    // For the mock to work visually, we might need to "mock" saving these as exclusion scopes if they don't exist
    // But for now, let's just update the user tags. 
    // IMPORTANT: The current mock logic separates allowed/denied based on whether the scope definition says 'inclusion' or 'exclusion'.
    // If we add a new tag here that isn't in scopes, it won't show up as denied unless we add a scope definition too.
    
    // Hack for mock: Ensure any new restriction tag is treated as exclusion in our "database"
    restrictionTags.forEach(tag => {
        if (!INITIAL_DATA.scopes.find(s => s.name === tag)) {
            INITIAL_DATA.scopes.push({
                id: `mock-scope-${Date.now()}-${tag}`,
                name: tag,
                description: 'Auto-generated restriction',
                strategy: 'exclusion',
                tags: [tag],
                modules: [],
                color: '#ff4d4f'
            });
        }
    });

    updateUserMutation.mutate({
        visibilityScope: 'restricted',
        tags: [...allowedTags, ...restrictionTags]
    });

    message.success('Restricciones actualizadas');
    setIsRestrictionsModalOpen(false);
  };

  // Open edit modal with user's current data
  const openEditModal = () => {
    setEditProfileId(user.profileId);
    
    // Initialize access config based on user's current settings
    const isRestricted = user.visibilityScope === 'restricted';
    let initialModules: any[];
    if (user.moduleAccessConfig && user.moduleAccessConfig.length > 0) {
      initialModules = user.moduleAccessConfig.map((m: any, idx: number) => ({
        id: String(idx + 1),
        moduleKey: m.moduleKey,
        tags: m.tags,
        records: m.records
      }));
    } else if (isRestricted && user.tags.length > 0) {
      initialModules = [{ id: '1', moduleKey: 'units', tags: user.tags, records: [] }];
    } else {
      initialModules = [{ id: '1', moduleKey: null, tags: [], records: [] }];
    }
    
    setEditAccessConfig({
      enabled: isRestricted,
      mode: 'custom',
      selectedRuleIds: [],
      selectedRestrictionRuleIds: [],
      limitType: 'allow',
      modules: initialModules,
      customRestrictions: [],
      saveAsRule: false,
      newRuleName: '',
      newRuleDescription: ''
    });
    
    setIsEditModalOpen(true);
  };

  // Save edit modal changes
  const handleSaveEdit = () => {
    // Map new config structure to legacy 'tags' for compatibility
    let mappedTags: string[] = [];
    
    if (editAccessConfig.enabled) {
      if (editAccessConfig.mode === 'rules' && editAccessConfig.selectedRuleIds.length > 0) {
        const rules = INITIAL_DATA.scopes.filter(s => editAccessConfig.selectedRuleIds.includes(s.id));
        mappedTags = rules.flatMap(r => r.tags);
      } else {
        mappedTags = editAccessConfig.modules.flatMap(m => m.tags);
      }
    }

    updateUserMutation.mutate({
      profileId: editProfileId,
      visibilityScope: editAccessConfig.enabled ? 'restricted' : 'full',
      tags: mappedTags,
      moduleAccessConfig: editAccessConfig.modules
    });

    message.success('Usuario actualizado correctamente');
    setIsEditModalOpen(false);
  };

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title={user.name} 
          backAction={() => navigate('/usuarios')}
          extraAction={
            !isOwnerUser ? (
              <Space>
                <Button 
                  icon={<EditOutlined />} 
                  onClick={() => navigate(`/usuarios/${id}/edit`)}
                  style={{
                    borderRadius: 8,
                    borderColor: '#d9d9d9',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    height: 32,
                    padding: '0 12px'
                  }}
                >
                  Editar
                </Button>
                {moreItems && moreItems.length > 0 && (
                  <Dropdown menu={{ items: moreItems }} placement="bottomRight" arrow>
                    <Button icon={<MoreOutlined />} className="module-icon-button" />
                  </Dropdown>
                )}
              </Space>
            ) : null
          }
        />
      </div>

      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflowY: 'auto' }}>
        <Row gutter={[24, 24]}>
          <Col span={24}>
            <Card 
              title="Información General" 
              bordered 
              style={{ height: '100%', borderColor: '#d9d9d9', borderRadius: 12, boxShadow: 'none' }}
              headStyle={{ borderBottom: 'none', marginBottom: 0, paddingBottom: 0 }}
              bodyStyle={{ paddingTop: 0 }}
            >
              <Row gutter={[24, 24]}>
                <Col span={12}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <Text strong style={{ display: 'block', marginBottom: 8 }}>Imagen de perfil</Text>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <Avatar 
                        size={64} 
                        src={user.status === 'pending' ? undefined : user.avatar} 
                        icon={(!user.avatar || user.status === 'pending') ? <UserOutlined /> : undefined} 
                        style={(!user.avatar || user.status === 'pending') ? { backgroundColor: '#f0f0f0', color: '#bfbfbf' } : undefined} 
                      />
                    </div>
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <Text strong style={{ display: 'block', marginBottom: 8 }}>Perfil:</Text>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <a 
                        onClick={(e) => {
                          e.preventDefault();
                          handleOpenProfileDetail();
                        }} 
                        style={{ fontSize: 14, color: '#1867FF', cursor: 'pointer' }}
                      >
                        {isOwnerUser ? 'Administrador' : (profile?.name || user.profileId)}
                      </a>
                      {isOwnerUser && (
                        <Tag color="gold" style={{ margin: 0, fontSize: 11 }}>Propietario</Tag>
                      )}
                    </div>
                  </div>
                </Col>
                
                <Col span={12}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <Text strong style={{ display: 'block', marginBottom: 4 }}>Nombre</Text>
                    <Text type="secondary">{user.name}</Text>
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <Text strong style={{ display: 'block', marginBottom: 4 }}>Email</Text>
                    <Text type="secondary">{user.email}</Text>
                  </div>
                </Col>

                <Col span={12}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <Text strong style={{ display: 'block', marginBottom: 4 }}>Estado</Text>
                    <div>
                        <Tag color={user.status === 'active' ? 'success' : user.status === 'pending' ? 'warning' : 'default'}>
                          {user.status === 'active' ? 'Activo' : user.status === 'pending' ? 'Pendiente' : 'Inactivo'}
                        </Tag>
                    </div>
                  </div>
                </Col>
                <Col span={12}>
                   <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <Text strong style={{ display: 'block', marginBottom: 4 }}>Último acceso</Text>
                    <Text type="secondary">{user.status === 'pending' ? '--' : new Date(user.lastAccess).toLocaleString()}</Text>
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>

          <Col span={24}>
            <Card 
              title="Control de acceso" 
              bordered 
              style={{ height: '100%', borderColor: '#d9d9d9', borderRadius: 12, boxShadow: 'none' }}
              headStyle={{ borderBottom: 'none', marginBottom: 0, paddingBottom: 0 }}
              bodyStyle={{ paddingTop: 0 }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {status.icon}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                    <Text strong style={{ color: status.color }}>{status.title}</Text>
                    <Text type="secondary" style={{ fontSize: 13 }}>{status.subcopy}</Text>
                  </div>
                </div>

                {conflictTags.length > 0 && (
                  <Alert 
                    type="warning"
                    showIcon
                    icon={<WarningOutlined />}
                    message="Conflicto de etiquetas detectado"
                    description={
                      <span>
                        Las siguientes etiquetas están en ambas listas. Las restricciones prevalecen:{' '}
                        {conflictTags.map(t => <Tag key={t.name} color="warning">{t.name}</Tag>)}
                      </span>
                    }
                  />
                )}

                {(allowedTagsList.length > 0 || deniedTagsList.length > 0) && (
                  <div style={{ marginTop: 4, border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
                      <div style={{ padding: '12px 16px', background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                          {(flow === 'B' || flow === 'C') ? (
                          <Row gutter={[8, 8]}>
                              <Col span={4}>
                                  <Text type="secondary" style={{ fontSize: 12 }}>Módulo</Text>
                              </Col>
                              <Col span={4}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                      <Tooltip 
                                          title="El Acceso de perfil determina los módulos que el usuario tiene permiso de ver."
                                          placement="top"
                                      >
                                          <InfoCircleOutlined style={{ fontSize: 12, color: '#8c8c8c', cursor: 'pointer' }} />
                                      </Tooltip>
                                      <Text type="secondary" style={{ fontSize: 12 }}>Acceso de perfil</Text>
                                  </div>
                              </Col>
                              <Col span={6}>
                                  <Text type="secondary" style={{ fontSize: 12 }}>Acceso de visibilidad</Text>
                              </Col>
                              <Col span={5}>
                                  <Text type="secondary" style={{ fontSize: 12 }}>Etiquetas seleccionadas</Text>
                              </Col>
                              <Col span={5}>
                                  <Text type="secondary" style={{ fontSize: 12 }}>Registros seleccionados</Text>
                              </Col>
                          </Row>
                          ) : (
                          <Row gutter={[16, 16]}>
                              <Col span={6}>
                                  <Text type="secondary" style={{ fontSize: 12 }}>Módulo</Text>
                              </Col>
                              <Col span={6}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                      <Tooltip 
                                          title="El Acceso de perfil determina los módulos que el usuario tiene permiso de ver. Al cambiar de perfil, se conservará la visibilidad de registros previamente seleccionada."
                                          placement="top"
                                      >
                                          <InfoCircleOutlined style={{ fontSize: 12, color: '#8c8c8c', cursor: 'pointer' }} />
                                      </Tooltip>
                                      <Text type="secondary" style={{ fontSize: 12 }}>Acceso de perfil</Text>
                                  </div>
                              </Col>
                              <Col span={12}>
                                  <Text type="secondary" style={{ fontSize: 12 }}>Acceso de visibilidad</Text>
                              </Col>
                          </Row>
                          )}
                      </div>
                      
                      <div style={{ background: '#fff' }}>
                          {MODULES.map((moduleDef, index) => {
                              const isUnits = moduleDef.key === 'units';
                              const hasAllowedTags = allowedTagsList.length > 0;
                              const hasDeniedTags = deniedTagsList.length > 0;
                              
                              // Get module-specific access config
                              const moduleConfig = user.moduleAccessConfig?.find((m: { moduleKey: string }) => m.moduleKey === moduleDef.key);
                              const hasModuleTags = moduleConfig?.tags && moduleConfig.tags.length > 0;
                              const hasModuleRecords = moduleConfig?.records && moduleConfig.records.length > 0;
                              
                              // Check profile permission
                              // @ts-ignore - types are mock simplified
                              const perm = profilePermissions[moduleDef.key];
                              const hasProfileAccess = perm ? (perm.enabled || perm.level !== 'none') : false;
                              
                              let accessNode;
                              
                              if (isUnits && (hasAllowedTags || hasDeniedTags || hasModuleTags || hasModuleRecords)) {
                                  accessNode = (
                                      <Space direction="vertical" size={2} style={{ width: '100%' }}>
                                          {hasAllowedTags && (
                                              <div style={{ fontSize: 13, color: '#595959' }}>
                                                  Unidades: <Text strong>{allowedTagsList.map(t => t.name).join(', ')}</Text>
                                              </div>
                                          )}
                                          {hasModuleTags && !hasAllowedTags && (
                                              <div style={{ fontSize: 13, color: '#595959' }}>
                                                  Unidades: <Text strong>{moduleConfig!.tags.join(', ')}</Text>
                                              </div>
                                          )}
                                          {hasModuleRecords && (
                                              <div style={{ fontSize: 13, color: '#595959' }}>
                                                  Registros: <Text strong>{getRecordNames(moduleConfig!.records)}</Text>
                                              </div>
                                          )}
                                          {hasDeniedTags && (
                                               <div style={{ fontSize: 13, color: '#595959' }}>
                                                  Restricciones: <Text strong>{deniedTagsList.map(t => t.name).join(', ')}</Text>
                                               </div>
                                          )}
                                      </Space>
                                  );
                              } else if (hasModuleTags || hasModuleRecords) {
                                  accessNode = (
                                      <Space direction="vertical" size={2} style={{ width: '100%' }}>
                                          {hasModuleTags && (
                                              <div style={{ fontSize: 13, color: '#595959' }}>
                                                  Etiquetas: <Text strong>{moduleConfig!.tags.join(', ')}</Text>
                                              </div>
                                          )}
                                          {hasModuleRecords && (
                                              <div style={{ fontSize: 13, color: '#595959' }}>
                                                  Registros: <Text strong>{getRecordNames(moduleConfig!.records)}</Text>
                                              </div>
                                          )}
                                      </Space>
                                  );
                              } else {
                                  let text = 'Todos';
                                  switch (moduleDef.key) {
                                    case 'units': text = 'Todas las unidades'; break;
                                    case 'devices': text = 'Todos los dispositivos'; break;
                                    case 'zones': text = 'Todas las zonas'; break;
                                    case 'events': text = 'Todos los eventos'; break;
                                    case 'reports': text = 'Todos los reportes'; break;
                                    case 'rules': text = 'Todas las reglas'; break;
                                    case 'commands': text = 'Todos los comandos'; break;
                                  }
                                  accessNode = <Tag color="blue" style={{ margin: 0 }}>{text}</Tag>;
                              }

                              // Get tags and records for flow B/C display
                              // For units module, also check allowedTagsList
                              let moduleTags = moduleConfig?.tags || [];
                              if (isUnits && allowedTagsList.length > 0 && moduleTags.length === 0) {
                                  moduleTags = allowedTagsList.map(t => t.name);
                              }
                              const moduleRecords = moduleConfig?.records || [];
                              const visibilityMode = moduleTags.length > 0 || moduleRecords.length > 0 
                                  ? 'Solo mostrar seleccionados' 
                                  : 'Todos';

                              // Flow B and C: Extended table with 5 columns
                              if (flow === 'B' || flow === 'C') {
                                  return (
                                      <React.Fragment key={moduleDef.key}>
                                          {index > 0 && <Divider style={{ margin: 0 }} />}
                                          <div style={{ padding: '12px 16px' }}>
                                              <Row gutter={[8, 8]} align="middle">
                                                  <Col span={4}>
                                                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                          <div style={{ 
                                                              width: 24, 
                                                              height: 24, 
                                                              display: 'flex', 
                                                              alignItems: 'center', 
                                                              justifyContent: 'center',
                                                              color: '#000000',
                                                              fontSize: '16px'
                                                          }}>
                                                              {getModuleIcon(moduleDef.key)}
                                                          </div>
                                                          <Text style={{ fontSize: 13, fontWeight: 500, color: '#595959' }}>
                                                              {moduleDef.label}
                                                          </Text>
                                                      </div>
                                                  </Col>
                                                  <Col span={4}>
                                                      {hasProfileAccess ? (
                                                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                              <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 14 }} />
                                                              <Text style={{ color: '#52c41a', fontSize: 12 }}>Permitido</Text>
                                                          </div>
                                                      ) : (
                                                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                              <StopOutlined style={{ color: '#ff4d4f', fontSize: 14 }} />
                                                              <Text style={{ color: '#ff4d4f', fontSize: 12 }}>Denegado</Text>
                                                          </div>
                                                      )}
                                                  </Col>
                                                  <Col span={6}>
                                                      <Tag color={visibilityMode === 'Todos' ? 'blue' : 'orange'} style={{ margin: 0 }}>
                                                          {visibilityMode}
                                                      </Tag>
                                                  </Col>
                                                  <Col span={5}>
                                                      {moduleTags.length > 0 ? (
                                                          <Tooltip title={moduleTags.join(', ')}>
                                                              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                                  <Tag color="default" style={{ margin: 0 }}>{moduleTags[0]}</Tag>
                                                                  {moduleTags.length > 1 && (
                                                                      <Tag color="default" style={{ margin: 0 }}>+{moduleTags.length - 1}</Tag>
                                                                  )}
                                                              </div>
                                                          </Tooltip>
                                                      ) : (
                                                          <Text type="secondary" style={{ fontSize: 12 }}>-</Text>
                                                      )}
                                                  </Col>
                                                  <Col span={5}>
                                                      {moduleRecords.length > 0 ? (
                                                          <Tooltip title={getRecordNames(moduleRecords)}>
                                                              <Tag color="default" style={{ margin: 0 }}>{moduleRecords.length} seleccionados</Tag>
                                                          </Tooltip>
                                                      ) : (
                                                          <Text type="secondary" style={{ fontSize: 12 }}>-</Text>
                                                      )}
                                                  </Col>
                                              </Row>
                                          </div>
                                      </React.Fragment>
                                  );
                              }

                              // Flow A: Original table with 3 columns
                              return (
                                  <React.Fragment key={moduleDef.key}>
                                      {index > 0 && <Divider style={{ margin: 0 }} />}
                                      <div style={{ padding: '12px 16px' }}>
                                          <Row gutter={[16, 16]} align="middle">
                                              <Col span={6}>
                                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                      <div style={{ 
                                                          width: 32, 
                                                          height: 32, 
                                                          display: 'flex', 
                                                          alignItems: 'center', 
                                                          justifyContent: 'center',
                                                          color: '#000000',
                                                          fontSize: '18px'
                                                      }}>
                                                          {getModuleIcon(moduleDef.key)}
                                                      </div>
                                                      <Text style={{ fontSize: 14, fontWeight: 500, color: '#595959' }}>
                                                          {moduleDef.label}
                                                      </Text>
                                                  </div>
                                              </Col>
                                              <Col span={6}>
                                                  {hasProfileAccess ? (
                                                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                          <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '16px' }} />
                                                          <Text style={{ color: '#52c41a', fontSize: 13 }}>Permitido</Text>
                                                      </div>
                                                  ) : (
                                                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                          <StopOutlined style={{ color: '#ff4d4f', fontSize: '16px' }} />
                                                          <Text style={{ color: '#ff4d4f', fontSize: 13 }}>Denegado</Text>
                                                      </div>
                                                  )}
                                              </Col>
                                              <Col span={12}>
                                                  {accessNode}
                                              </Col>
                                          </Row>
                                      </div>
                                  </React.Fragment>
                              );
                          })}
                      </div>
                  </div>
                )}
              </div>
            </Card>
          </Col>
          {/* Restrictions section - Hidden in Flow B */}
          {flow === 'A' && (
          <Col span={24}>
            <Card 
              title="Restricciones"
              bordered 
              style={{ height: '100%', borderColor: '#d9d9d9', borderRadius: 12, boxShadow: 'none' }}
              headStyle={{ borderBottom: 'none', marginBottom: 0, paddingBottom: 0 }}
              bodyStyle={{ paddingTop: 0 }}
            >
              <div style={{ padding: '0 0 12px 0' }}>
                {deniedTagsList.length === 0 ? (
                   <Text type="secondary">Sin restricción</Text>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                     <div style={{ border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
                          <div style={{ padding: '12px 16px', background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                              <Row gutter={[16, 16]}>
                                  <Col span={12}>
                                      <Text type="secondary" style={{ fontSize: 12 }}>Módulo</Text>
                                  </Col>
                                  <Col span={12}>
                                      <Text type="secondary" style={{ fontSize: 12 }}>Restricción</Text>
                                  </Col>
                              </Row>
                          </div>
                          
                          <div style={{ background: '#fff', padding: '12px 16px' }}>
                               {/* Simplified display of restrictions */}
                               {deniedTagsList.length > 0 && (
                                   <Row gutter={[16, 16]} align="middle">
                                      <Col span={12}>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                              <div style={{ 
                                                  width: 32, 
                                                  height: 32, 
                                                  display: 'flex', 
                                                  alignItems: 'center', 
                                                  justifyContent: 'center',
                                                  color: '#000000',
                                                  fontSize: '18px'
                                              }}>
                                                  <StopOutlined style={{ color: '#faad14' }} />
                                              </div>
                                              <Text style={{ fontSize: 14, fontWeight: 500, color: '#595959' }}>
                                                  Unidades y Dispositivos
                                              </Text>
                                          </div>
                                      </Col>
                                      <Col span={12}>
                                          <Space direction="vertical" size={2}>
                                             <div style={{ fontSize: 13, color: '#595959' }}>
                                                  Restricciones: <Text strong>{deniedTagsList.map(t => t.name).join(', ')}</Text>
                                               </div>
                                          </Space>
                                      </Col>
                                   </Row>
                               )}
                          </div>
                     </div>
                  </div>
                )}
              </div>
            </Card>
          </Col>
          )}
        </Row>
      </div>

      <Modal
        title="Editar restricciones"
        open={isRestrictionsModalOpen}
        onOk={handleSaveRestrictions}
        onCancel={() => setIsRestrictionsModalOpen(false)}
        width={800}
        okText="Guardar"
        cancelText="Cancelar"
      >
          <AccessControlForm 
            initialState={restrictionsConfig}
            onChange={setRestrictionsConfig}
            showMainControl={false}
            showRestrictions={true}
            profileId={user?.profileId}
          />
      </Modal>

      <Modal
        title="Editar control de acceso"
        open={isScopeModalOpen}
        onOk={handleSaveScope}
        onCancel={() => setIsScopeModalOpen(false)}
        width={800}
        centered
        okText="Guardar"
        cancelText="Cancelar"
      >
          <AccessControlForm 
            initialState={accessConfig}
            onChange={setAccessConfig}
            profileId={user?.profileId}
          />
      </Modal>

      <Modal
        title="Cambiar perfil de usuario"
        open={isChangeProfileModalOpen}
        onOk={handleChangeProfile}
        onCancel={() => setIsChangeProfileModalOpen(false)}
        okText="Guardar cambios"
        cancelText="Cancelar"
      >
        <div style={{ padding: '12px 0' }}>
          <Text style={{ display: 'block', marginBottom: 12 }}>
            Selecciona el nuevo perfil para <strong>{user.name}</strong>. Esto actualizará sus permisos y accesos inmediatamente.
          </Text>
          <Select
            style={{ width: '100%' }}
            size="large"
            value={selectedNewProfileId}
            onChange={setSelectedNewProfileId}
            placeholder="Selecciona un perfil"
          >
            <Select.OptGroup label="Sistema">
              {activeProfiles.filter(p => p.type === 'system').map(p => (
                <Select.Option key={p.id} value={p.id}>{p.name}</Select.Option>
              ))}
            </Select.OptGroup>
            {activeProfiles.filter(p => p.type === 'custom').length > 0 && (
              <Select.OptGroup label="Personalizados">
                {activeProfiles.filter(p => p.type === 'custom').map(p => (
                  <Select.Option key={p.id} value={p.id}>{p.name}</Select.Option>
                ))}
              </Select.OptGroup>
            )}
          </Select>
          <div style={{ marginTop: 16, padding: '12px', background: '#e6f7ff', borderRadius: 8, border: '1px solid #91d5ff' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <InfoCircleOutlined style={{ color: '#1867FF', marginTop: 4 }} />
              <Text style={{ fontSize: 13, color: '#0050b3' }}>
                El usuario recibirá una notificación sobre el cambio de perfil y sus nuevos permisos se aplicarán en su próxima sesión o recarga.
              </Text>
            </div>
          </div>
        </div>
      </Modal>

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

      {/* Edit User Modal */}
      <Modal
        title="Editar Usuario"
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsEditModalOpen(false)}>
            Cancelar
          </Button>,
          <Button key="save" type="primary" onClick={handleSaveEdit} style={{ backgroundColor: '#1867FF' }}>
            Guardar Cambios
          </Button>
        ]}
        width={900}
        style={{ top: 20 }}
        bodyStyle={{ maxHeight: '80vh', overflowY: 'auto', padding: 24 }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Info General */}
          <ConfigCard title="Información General" headStyle={{ borderBottom: 0 }} bodyStyle={{ paddingTop: 0, paddingBottom: 12 }}>
            <ConfigRow gutter={24}>
              <ConfigCol span={12}>
                <FormLabel label="Correo Electrónico" style={{ marginBottom: 8 }} />
                <div style={{ 
                  padding: '8px 12px', 
                  background: '#f5f5f5', 
                  borderRadius: 6, 
                  color: '#8c8c8c',
                  fontSize: 14
                }}>
                  {user.email}
                </div>
              </ConfigCol>
              <ConfigCol span={12}>
                <FormLabel label="Seleccionar Perfil" style={{ marginBottom: 8 }} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <Select 
                    size="large" 
                    value={editProfileId}
                    onChange={(val) => setEditProfileId(val)}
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
              </ConfigCol>
            </ConfigRow>
          </ConfigCard>

          {/* Control de Acceso */}
          <ConfigCard 
            title="Control de Acceso"
            headStyle={{ borderBottom: 0 }}
            bodyStyle={{ paddingTop: 0 }}
          >
            <AccessControlForm 
              initialState={editAccessConfig}
              onChange={setEditAccessConfig}
              showMainControl={true}
              showRestrictions={false}
              profileId={editProfileId}
            />
          </ConfigCard>

          {/* Restricciones - Only in Flow A */}
          {flow === 'A' && (
            <ConfigCard 
              bodyStyle={{ paddingTop: 24, paddingBottom: 24 }}
            >
              <AccessControlForm 
                initialState={editAccessConfig}
                onChange={setEditAccessConfig}
                showMainControl={false}
                showRestrictions={true}
              />
            </ConfigCard>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default UserDetail;
