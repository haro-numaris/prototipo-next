import React, { useState, useMemo } from 'react';
import { 
  Typography, Button, Card, Row, Col, Avatar, Tag, Modal, Select, Space, message, Dropdown, MenuProps, Tooltip, Alert, DatePicker, Input
} from 'antd';
import { 
  EditOutlined, StopOutlined, UserOutlined, GlobalOutlined, InfoCircleOutlined, MoreOutlined, DeleteOutlined, WarningOutlined, CheckCircleOutlined, MinusCircleOutlined, ClockCircleOutlined, SwapOutlined, PauseCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../../lib/authContext';
import { INITIAL_DATA } from '../../lib/mockData';
import { ModulePageHeader } from '../../components/common/ModuleComponents';
import { useUsersStore } from '../../lib/usersStore';

const { Title, Text } = Typography;

interface AccessControlTag {
  id: string;
  name: string;
}

interface AccessControl {
  allowedTags: AccessControlTag[];
  deniedTags: AccessControlTag[];
}

import { ProfilePermissionsLayout, generateDefaultPermissions } from '../../components/config/ProfilePermissions';

const UserDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const { users, deleteUser, updateUser } = useUsersStore();
  const { currentUser } = useAuth();
  
  const user = users.find(u => u.id === id) || users[0];
  const profile = INITIAL_DATA.profiles.find(p => p.id === user.profileId);
  
  // State for Change Profile Modal
  const [isChangeProfileModalOpen, setIsChangeProfileModalOpen] = useState(false);
  const [selectedNewProfileId, setSelectedNewProfileId] = useState<string>(user.profileId);
  const activeProfiles = INITIAL_DATA.profiles.filter(p => p.status === 'active');

  // State for Profile Detail Modal
  const [isProfileDetailModalOpen, setIsProfileDetailModalOpen] = useState(false);
  const [selectedProfileDetail, setSelectedProfileDetail] = useState<any>(null);
  
  // Update selectedNewProfileId when user changes or modal opens
  React.useEffect(() => {
    if (user) {
      setSelectedNewProfileId(user.profileId);
    }
  }, [user]);

  const handleChangeProfile = () => {
    updateUser(user.id, { profileId: selectedNewProfileId }, currentUser);
    message.success('Perfil actualizado correctamente');
    setIsChangeProfileModalOpen(false);
  };

  const handleOpenProfileDetail = () => {
    if (profile) {
      let displayPermissions = profile.permissions;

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
          // For custom profiles or unknown system profiles, we might need a fallback
          // But usually custom profiles should have data. If mock data is missing, 
          // we'll show empty or maybe generate 'empty' level.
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

  const [accessControl, setAccessControl] = useState<AccessControl>(() => {
    if (user.visibilityScope === 'restricted' && user.tags.length > 0) {
      const allowed: AccessControlTag[] = [];
      const denied: AccessControlTag[] = [];
      user.tags.forEach(tagName => {
        const scope = INITIAL_DATA.scopes.find(s => s.name === tagName);
        const tag = { id: tagName, name: tagName };
        if (scope?.strategy === 'exclusion') {
          denied.push(tag);
        } else {
          allowed.push(tag);
        }
      });
      return { allowedTags: allowed, deniedTags: denied };
    }
    return { allowedTags: [], deniedTags: [] };
  });
  
  const [isScopeModalOpen, setIsScopeModalOpen] = useState(false);
  const [editAllowedTags, setEditAllowedTags] = useState<string[]>([]);
  const [editDeniedTags, setEditDeniedTags] = useState<string[]>([]);
  
  const [isExtendModalOpen, setIsExtendModalOpen] = useState(false);
  const [extendDuration, setExtendDuration] = useState<string>('3days');
  const [extendDate, setExtendDate] = useState<dayjs.Dayjs>(dayjs().add(3, 'day'));
  const [extendReason, setExtendReason] = useState<string>('');

  const durationOptions = [
    { value: '1day', label: '1 día', days: 1 },
    { value: '3days', label: '3 días', days: 3 },
    { value: '7days', label: '7 días', days: 7 },
    { value: '14days', label: '14 días', days: 14 },
    { value: '30days', label: '30 días', days: 30 },
    { value: 'custom', label: 'Personalizado', days: 0 },
  ];

  const handleDurationChange = (value: string) => {
    setExtendDuration(value);
    const option = durationOptions.find(o => o.value === value);
    if (option && option.days > 0) {
      setExtendDate(dayjs().add(option.days, 'day'));
    }
  };

  const openExtendModal = () => {
    setExtendDuration('3days');
    setExtendDate(dayjs().add(3, 'day'));
    setExtendReason('');
    setIsExtendModalOpen(true);
  };

  const handleExtendAccess = () => {
    message.success(`Acceso extendido hasta ${extendDate.format('DD/MM/YYYY HH:mm')}`);
    setIsExtendModalOpen(false);
  };

  const openScopeModal = () => {
    setEditAllowedTags(accessControl.allowedTags.map(t => t.name));
    setEditDeniedTags(accessControl.deniedTags.map(t => t.name));
    setIsScopeModalOpen(true);
  };

  const handleSaveScope = () => {
    setAccessControl({
      allowedTags: editAllowedTags.map(name => ({ id: name, name })),
      deniedTags: editDeniedTags.map(name => ({ id: name, name }))
    });
    message.success('Control de acceso actualizado');
    setIsScopeModalOpen(false);
  };

  const conflictTags = accessControl.allowedTags.filter(at => 
    accessControl.deniedTags.some(dt => dt.name === at.name)
  );

  const getAccessStatus = () => {
    const hasAllowed = accessControl.allowedTags.length > 0;
    const hasDenied = accessControl.deniedTags.length > 0;

    if (!hasAllowed && !hasDenied) {
      return {
        title: 'Global',
        icon: <GlobalOutlined style={{ fontSize: 20, color: '#1890ff' }} />,
        color: '#1890ff',
        subcopy: 'Sin etiquetas configuradas. Acceso a todo lo permitido por su perfil.'
      };
    }
    if (hasAllowed && !hasDenied) {
      return {
        title: 'Limitado',
        icon: <CheckCircleOutlined style={{ fontSize: 20, color: '#faad14' }} />,
        color: '#faad14',
        subcopy: 'Estas son las condiciones que limitan lo que este usuario puede ver:'
      };
    }
    if (!hasAllowed && hasDenied) {
      return {
        title: 'Limitado',
        icon: <MinusCircleOutlined style={{ fontSize: 20, color: '#faad14' }} />,
        color: '#faad14',
        subcopy: `Acceso global con ${accessControl.deniedTags.length} restricción${accessControl.deniedTags.length > 1 ? 'es' : ''}.`
      };
    }
    return {
      title: 'Limitado',
      icon: <MinusCircleOutlined style={{ fontSize: 20, color: '#faad14' }} />,
      color: '#faad14',
      subcopy: 'Estas son las condiciones que limitan lo que este usuario puede ver:'
    };
  };

  const status = getAccessStatus();

  const moreItems: MenuProps['items'] = [
    {
      key: 'deactivate',
      label: user.status === 'inactive' ? 'Activar usuario' : 'Desactivar usuario',
      icon: user.status === 'inactive' ? <CheckCircleOutlined /> : <PauseCircleOutlined />,
      onClick: () => {
        const newStatus = user.status === 'inactive' ? 'active' : 'inactive';
        updateUser(user.id, { status: newStatus }, currentUser);
        message.success(user.status === 'inactive' ? 'Usuario activado' : 'Usuario desactivado');
      }
    },
    {
      key: 'changeProfile',
      label: 'Cambiar perfil',
      icon: <SwapOutlined />,
      onClick: () => {
        setIsChangeProfileModalOpen(true);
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
        deleteUser(user.id);
        message.success('Usuario eliminado');
        navigate('/usuarios');
      }
    }
  ];

  const availableLimits = INITIAL_DATA.scopes.filter(s => s.strategy === 'inclusion').map(s => s.name);
  const availableRestrictions = INITIAL_DATA.scopes.filter(s => s.strategy === 'exclusion').map(s => s.name);

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title={user.name} 
          backAction={() => navigate('/usuarios')}
          extraAction={
            <Space>
              <Dropdown menu={{ items: moreItems }} placement="bottomRight" arrow>
                <Button icon={<MoreOutlined />} />
              </Dropdown>
            </Space>
          }
        />
      </div>

      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflowY: 'auto' }}>
        {user.isTemporary && user.status !== 'expired' && (
          <div style={{ marginBottom: 16, padding: 12, background: '#f0f5ff', borderRadius: 8, border: '1px solid #adc6ff' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ClockCircleOutlined style={{ color: '#1890ff' }} />
                <Text>
                  Acceso temporal activo hasta el <strong>{new Date(user.expiresAt!).toLocaleDateString()}</strong>
                </Text>
              </div>
              <Space>
                <Button size="small" onClick={openExtendModal}>
                  Extender acceso
                </Button>
                <Button size="small" danger onClick={() => message.success('Acceso revocado')}>
                  Revocar ahora
                </Button>
              </Space>
            </div>
          </div>
        )}

        {user.isTemporary && user.status === 'expired' && (
          <Alert 
            type="warning"
            showIcon
            icon={<WarningOutlined />}
            message="Acceso vencido"
            description="El acceso temporal de este usuario ha expirado. Puede extender el acceso o eliminar el usuario."
            style={{ marginBottom: 16 }}
            action={
              <Space>
                <Button size="small" type="primary" onClick={openExtendModal}>
                  Extender acceso
                </Button>
                <Button size="small" danger onClick={() => { message.success('Usuario eliminado'); navigate('/usuarios'); }}>
                  Eliminar usuario
                </Button>
              </Space>
            }
          />
        )}

        <Row gutter={[24, 24]}>
          <Col span={24}>
            <Card 
              title="Información General" 
              bordered 
              style={{ height: '100%', borderColor: '#f0f0f0', boxShadow: 'none' }}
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
                        src={user.avatar} 
                        icon={!user.avatar ? <UserOutlined /> : undefined} 
                        style={!user.avatar ? { backgroundColor: '#f0f0f0', color: '#bfbfbf' } : undefined} 
                      />
                    </div>
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <Text strong style={{ display: 'block', marginBottom: 8 }}>Perfil:</Text>
                    <div>
                      <a 
                        onClick={(e) => {
                          e.preventDefault();
                          handleOpenProfileDetail();
                        }} 
                        style={{ fontSize: 14, color: '#1890ff', cursor: 'pointer' }}
                      >
                        {profile?.name || user.profileId}
                      </a>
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
                        <Tag color={user.status === 'active' ? 'success' : user.status === 'expired' ? 'error' : 'default'}>
                          {user.status === 'expired' ? 'Expirado' : user.status === 'active' ? 'Activo' : user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                        </Tag>
                        {user.isTemporary && (
                          <Tag icon={<ClockCircleOutlined />} color="processing">Temporal</Tag>
                        )}
                    </div>
                  </div>
                </Col>
                <Col span={12}>
                   <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <Text strong style={{ display: 'block', marginBottom: 4 }}>Último acceso</Text>
                    <Text type="secondary">{new Date(user.lastAccess).toLocaleString()}</Text>
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>

          <Col span={24}>
            <Card 
              title="Control de acceso" 
              bordered 
              extra={<Button type="link" onClick={openScopeModal} style={{ paddingRight: 0 }}>Editar acceso</Button>}
              style={{ height: '100%', borderColor: '#f0f0f0', boxShadow: 'none' }}
              headStyle={{ borderBottom: 'none', marginBottom: 0, paddingBottom: 0 }}
              bodyStyle={{ paddingTop: 0 }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {status.icon}
                  <div>
                    <Text strong style={{ display: 'block', color: status.color }}>{status.title}</Text>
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

                {(accessControl.allowedTags.length > 0 || accessControl.deniedTags.length > 0) && (
                  <Row gutter={24}>
                    {accessControl.allowedTags.length > 0 && (
                      <Col span={accessControl.deniedTags.length > 0 ? 12 : 24}>
                        <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 8, padding: 16 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                            <CheckCircleOutlined style={{ color: '#52c41a' }} />
                            <Text strong>Reglas de acceso permitido</Text>
                          </div>
                          <Space wrap size={[8, 8]}>
                            {accessControl.allowedTags.map(tag => (
                              <Tag 
                                key={tag.id} 
                                color="success"
                                style={{ 
                                  borderColor: conflictTags.some(c => c.name === tag.name) ? '#faad14' : undefined,
                                  borderWidth: conflictTags.some(c => c.name === tag.name) ? 2 : 1
                                }}
                              >
                                {tag.name}
                              </Tag>
                            ))}
                          </Space>
                        </div>
                      </Col>
                    )}
                    {accessControl.deniedTags.length > 0 && (
                      <Col span={accessControl.allowedTags.length > 0 ? 12 : 24}>
                        <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 8, padding: 16 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                            <StopOutlined style={{ color: '#ff4d4f' }} />
                            <Text strong>Reglas de acceso restringido</Text>
                          </div>
                          <Space wrap size={[8, 8]}>
                            {accessControl.deniedTags.map(tag => (
                              <Tag key={tag.id} color="error">{tag.name}</Tag>
                            ))}
                          </Space>
                        </div>
                      </Col>
                    )}
                  </Row>
                )}

                <Text type="secondary" style={{ fontSize: 12 }}>
                  <InfoCircleOutlined style={{ marginRight: 4 }} />
                  La visibilidad en la plataforma es la suma de las reglas de acceso asignadas.
                </Text>
              </div>
            </Card>
          </Col>
        </Row>
      </div>

      <Modal
        title="Editar control de acceso"
        open={isScopeModalOpen}
        onOk={handleSaveScope}
        onCancel={() => setIsScopeModalOpen(false)}
        width={600}
        okText="Guardar"
        cancelText="Cancelar"
      >
        <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <CheckCircleOutlined style={{ color: '#52c41a' }} />
              <Text strong>Reglas de acceso permitido</Text>
            </div>
            <Text type="secondary" style={{ display: 'block', marginBottom: 8, fontSize: 12 }}>
              Delimita la visibilidad del usuario a registros específicos. Si está vacío, tiene acceso global.
            </Text>
            <Select
              mode="multiple"
              style={{ width: '100%' }}
              placeholder="Seleccionar reglas de acceso permitido..."
              value={editAllowedTags}
              onChange={setEditAllowedTags}
            >
              {availableLimits.map(scope => (
                <Select.Option key={scope} value={scope}>{scope}</Select.Option>
              ))}
            </Select>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <StopOutlined style={{ color: '#ff4d4f' }} />
              <Text strong>Reglas de acceso restringido</Text>
            </div>
            <Text type="secondary" style={{ display: 'block', marginBottom: 8, fontSize: 12 }}>
              Excluye la visibilidad del usuario sobre registros específicos. El acceso restringido siempre prevalece.
            </Text>
            <Select
              mode="multiple"
              style={{ width: '100%' }}
              placeholder="Seleccionar reglas de acceso restringido..."
              value={editDeniedTags}
              onChange={setEditDeniedTags}
            >
              {availableRestrictions.map(scope => (
                <Select.Option key={scope} value={scope}>{scope}</Select.Option>
              ))}
            </Select>
          </div>
        </div>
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
              <InfoCircleOutlined style={{ color: '#1890ff', marginTop: 4 }} />
              <Text style={{ fontSize: 13, color: '#0050b3' }}>
                El usuario recibirá una notificación sobre el cambio de perfil y sus nuevos permisos se aplicarán en su próxima sesión o recarga.
              </Text>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        title="Extender acceso temporal"
        open={isExtendModalOpen}
        onCancel={() => setIsExtendModalOpen(false)}
        onOk={handleExtendAccess}
        okText="Extender"
        cancelText="Cancelar"
        width={600}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 8 }}>
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <Text style={{ display: 'block', marginBottom: 8 }}>Duración</Text>
              <Select
                style={{ width: '100%' }}
                value={extendDuration}
                onChange={handleDurationChange}
              >
                {durationOptions.map(opt => (
                  <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
                ))}
              </Select>
            </div>
            <div style={{ flex: 1 }}>
              <Text style={{ display: 'block', marginBottom: 8 }}>
                <span style={{ color: '#ff4d4f' }}>*</span> Expira el
              </Text>
              <DatePicker
                showTime
                format="DD/MM/YYYY HH:mm"
                value={extendDate}
                onChange={(date) => date && setExtendDate(date)}
                style={{ width: '100%' }}
                disabled={extendDuration !== 'custom'}
              />
            </div>
          </div>

          <div>
            <Text style={{ display: 'block', marginBottom: 8 }}>Motivo (opcional)</Text>
            <Input.TextArea
              placeholder="Ej. Soporte técnico / Ticket #1234 / Auditoría externa..."
              value={extendReason}
              onChange={(e) => setExtendReason(e.target.value)}
              rows={2}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#8c8c8c', fontSize: 13 }}>
            <InfoCircleOutlined />
            <Text type="secondary" style={{ fontSize: 13 }}>
              El acceso se revoca automáticamente al vencer. El usuario podrá ver la fecha de expiración en su perfil.
            </Text>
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
            <div style={{ background: '#f5f5f5', padding: 16, borderRadius: 8 }}>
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
    </div>
  );
};

export default UserDetail;
