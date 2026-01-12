import React from 'react';
import { 
  Typography, Button, Dropdown, Tag, Table, Space, Avatar, message, Row, Col, MenuProps, Tabs
} from 'antd';
import { 
  EditOutlined, MoreOutlined, UserOutlined, DeleteOutlined, CopyOutlined, LockOutlined, StopOutlined, CheckCircleOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { INITIAL_DATA } from '../../lib/mockData';
import { ModulePageHeader } from '../../components/common/ModuleComponents';
import { 
  ProfilePermissionsLayout, 
  generateDefaultPermissions,
  ModulePermission 
} from '../../components/config/ProfilePermissions';
import { useProfileStore } from '../../lib/profileStore';

const { Title, Text } = Typography;

const ProfileDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const { getProfile, deleteProfile, toggleStatus, duplicateProfile } = useProfileStore();
  const profile = getProfile(id || '');
  
  if (!profile) {
    navigate('/usuarios/perfiles');
    return null;
  }
  
  const users = INITIAL_DATA.users.filter(u => u.profileId === id);
  const isSystem = profile.type === 'system';

  const getProfilePermissions = (): { [key: string]: ModulePermission } => {
    if (profile.permissions && Object.keys(profile.permissions).length > 0) {
      return profile.permissions;
    }
    switch (profile.id) {
      case 'sys-admin': return generateDefaultPermissions('admin');
      case 'sys-config': return generateDefaultPermissions('config');
      case 'sys-operator': return generateDefaultPermissions('operator');
      case 'sys-auditor': return generateDefaultPermissions('auditor');
      default: return generateDefaultPermissions('empty');
    }
  };

  const permissions = getProfilePermissions();

  const handleDelete = () => {
    if (users.length > 0) {
      message.error('No se puede eliminar un perfil con usuarios asignados');
    } else {
      deleteProfile(profile.id);
      message.success('Perfil eliminado');
      navigate('/usuarios/perfiles');
    }
  };

  const handleToggleStatus = () => {
    toggleStatus(profile.id);
    message.success(profile.status === 'active' ? 'Perfil desactivado' : 'Perfil activado');
  };

  const handleDuplicate = () => {
    const newId = duplicateProfile(profile.id);
    message.success('Perfil duplicado correctamente');
    navigate(`/usuarios/perfiles/${newId}`);
  };

  const isAdminProfile = profile.id === 'sys-admin';

  const moreItems: MenuProps['items'] = [
    { 
      key: 'duplicate', 
      label: 'Duplicar perfil', 
      icon: <CopyOutlined />,
      onClick: handleDuplicate
    },
    { 
      key: 'toggle', 
      label: profile.status === 'active' ? 'Ocultar' : 'Mostrar', 
      icon: profile.status === 'active' ? <StopOutlined /> : <CheckCircleOutlined />,
      onClick: handleToggleStatus
    },
    ...(isAdminProfile ? [] : [
      { type: 'divider' as const },
      { 
        key: 'delete', 
        label: 'Eliminar', 
        danger: true, 
        icon: <DeleteOutlined />, 
        disabled: users.length > 0,
        onClick: handleDelete
      },
    ]),
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title={
            <Space>
              {profile.name}
              {isSystem && (
                <Tag icon={<LockOutlined />} color="default">Sistema</Tag>
              )}
            </Space>
          }
          backAction={() => navigate('/usuarios/perfiles')}
          extraAction={
            <Space>
              {profile.id !== 'sys-admin' && (
                <Button icon={<EditOutlined />} onClick={() => navigate(`/usuarios/perfiles/${profile.id}/edit`)}>
                  Editar
                </Button>
              )}
              <Dropdown menu={{ items: moreItems }} placement="bottomRight" arrow>
                <Button icon={<MoreOutlined />} />
              </Dropdown>
            </Space>
          }
        />
      </div>

      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflowY: 'auto' }}>
        <Tabs 
          items={[
            {
              key: 'general',
              label: 'Información General',
              children: (
                <div style={{ paddingTop: 16 }}>
                  <Row gutter={[24, 24]}>
                    <Col span={24}>
                      <div style={{ background: '#fff', padding: 20, borderRadius: 8, border: '1px solid #f0f0f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                          <Title level={5} style={{ margin: 0 }}>Información General</Title>
                        </div>
                        <div style={{ marginBottom: 16 }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>Descripción</Text>
                          <div style={{ marginTop: 4 }}>
                            <Text>{profile.description || 'Sin descripción'}</Text>
                          </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
                          <div>
                            <Text type="secondary" style={{ fontSize: 12 }}>Tipo de Perfil</Text>
                            <div style={{ marginTop: 4 }}>
                              <Text strong>{isSystem ? 'Sistema (Predefinido)' : 'Personalizado'}</Text>
                            </div>
                          </div>
                          <div>
                            <Text type="secondary" style={{ fontSize: 12 }}>Visibilidad</Text>
                            <div style={{ marginTop: 4 }}>
                              <span style={{ color: profile.status === 'active' ? '#262626' : '#bfbfbf' }}>
                                {profile.status === 'active' ? 'Visible' : 'Oculto'}
                              </span>
                            </div>
                          </div>
                          <div>
                            <Text type="secondary" style={{ fontSize: 12 }}>Fecha de creación</Text>
                            <div style={{ marginTop: 4 }}>
                              <Text>{new Date(profile.createdAt).toLocaleDateString()}</Text>
                            </div>
                          </div>
                          <div>
                            <Text type="secondary" style={{ fontSize: 12 }}>Usuarios asignados</Text>
                            <div style={{ marginTop: 4 }}>
                              <Text strong>{users.length}</Text>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Col>

                    <Col span={24}>
                      <div style={{ background: '#fff', padding: 20, borderRadius: 8, border: '1px solid #f0f0f0' }}>
                        <Title level={5} style={{ margin: 0, marginBottom: 16 }}>Permisos</Title>
                        <ProfilePermissionsLayout 
                          permissions={permissions}
                          readOnly={true}
                        />
                      </div>
                    </Col>
                  </Row>
                </div>
              )
            },
            {
              key: 'users',
              label: `Usuarios Asignados (${users.length})`,
              children: (
                <div style={{ paddingTop: 16 }}>
                  <div style={{ background: '#fff', padding: 20, borderRadius: 8, border: '1px solid #f0f0f0' }}>
                    <Table 
                      dataSource={users}
                      rowKey="id"
                      pagination={false}
                      size="small"
                      columns={[
                        { 
                          title: 'Nombre', 
                          dataIndex: 'name', 
                          key: 'name', 
                          render: (t, r: any) => (
                            <Space>
                              <Avatar 
                                size="small" 
                                src={r.avatar}
                                icon={!r.avatar ? <UserOutlined /> : undefined}
                                style={!r.avatar ? { backgroundColor: '#f0f0f0', color: '#bfbfbf' } : undefined}
                              />
                              <a onClick={() => navigate(`/usuarios/${r.id}`)} style={{ color: '#1890ff' }}>{t}</a>
                            </Space>
                          )
                        },
                        { title: 'Email', dataIndex: 'email', key: 'email' },
                        { 
                          title: 'Estado', 
                          dataIndex: 'status', 
                          key: 'status', 
                          render: (s: string) => {
                            let color = '#595959';
                            let text = 'Desactivado';
                            if (s === 'active') { color = '#52c41a'; text = 'Activo'; }
                            else if (s === 'pending') { color = '#faad14'; text = 'Pendiente'; }
                            return (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: color, flexShrink: 0 }} />
                                <span>{text}</span>
                              </div>
                            );
                          }
                        },
                        { 
                          title: 'Último acceso', 
                          dataIndex: 'lastAccess', 
                          render: (d: string) => new Date(d).toLocaleDateString() 
                        },
                      ]}
                    />
                  </div>
                </div>
              )
            }
          ]} 
        />
      </div>
    </div>
  );
};

export default ProfileDetail;
