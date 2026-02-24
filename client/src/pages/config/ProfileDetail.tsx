import React, { useState } from 'react';
import { 
  Typography, Button, Dropdown, Tag, Table, Space, Avatar, message, Row, Col, MenuProps, Tabs, Spin
} from 'antd';
import { 
  EditOutlined, MoreOutlined, UserOutlined, DeleteOutlined, CopyOutlined, LockOutlined, StopOutlined, CheckCircleOutlined
} from '@ant-design/icons';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { usersAPI } from '../../lib/api';
import { ModulePageHeader } from '../../components/common/ModuleComponents';
import { 
  ProfilePermissionsLayout, 
  generateDefaultPermissions,
  ModulePermission 
} from '../../components/config/ProfilePermissions';
import { useProfileStore } from '../../lib/profileStore';
import { CustomPagination } from '../../components/common/CustomPagination';
import { useABTest } from '../../lib/abTestContext';

const { Title, Text } = Typography;

const ProfileDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { version } = useABTest();
  
  const { getProfile, deleteProfile, toggleStatus, duplicateProfile } = useProfileStore();
  const profile = getProfile(id || '');
  
  const [usersCurrentPage, setUsersCurrentPage] = useState(1);
  const usersPageSize = 10;
  
  // Fetch users from API
  const { data: allUsers = [], isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: usersAPI.list
  });
  
  // Filter users by this profile
  const users = allUsers.filter((u: any) => u.profileId === id);
  const paginatedUsers = users.slice((usersCurrentPage - 1) * usersPageSize, usersCurrentPage * usersPageSize);
  
  if (!profile) {
    navigate('/usuarios/perfiles');
    return null;
  }
  
  const isSystem = profile.type === 'system';

  const getProfilePermissions = (): { [key: string]: ModulePermission } => {
    if (profile.permissions && Object.keys(profile.permissions).length > 0) {
      return profile.permissions;
    }
    switch (profile.id) {
      case 'sys-owner': return generateDefaultPermissions('owner');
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
    ...(version === 'final' ? [{ 
      key: 'toggle', 
      label: profile.status === 'active' ? 'Ocultar' : 'Mostrar', 
      icon: profile.status === 'active' ? <StopOutlined /> : <CheckCircleOutlined />,
      onClick: handleToggleStatus
    }] : []),
    ...(isAdminProfile ? [] : [
      ...(version === 'final' ? [{ type: 'divider' as const }] : []),
      { 
        key: 'delete', 
        label: 'Eliminar', 
        danger: true, 
        icon: <DeleteOutlined style={{ color: '#ff4d4f' }} />, 
        disabled: users.length > 0,
        onClick: handleDelete
      },
    ]),
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title={profile.name}
          backAction={() => navigate('/usuarios/perfiles')}
          extraAction={
            <Space>
              {profile.id !== 'sys-admin' && (
                <Button icon={<EditOutlined />} onClick={() => navigate(`/usuarios/perfiles/${profile.id}/edit`)}>
                  Editar
                </Button>
              )}
              {(moreItems && moreItems.filter(item => item && item.key).length > 0) && (
                <Dropdown menu={{ items: moreItems }} placement="bottomRight" arrow>
                  <Button icon={<MoreOutlined />} className="module-icon-button" />
                </Dropdown>
              )}
            </Space>
          }
        />
      </div>

      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflowY: 'auto' }}>
        <Tabs 
          className="module-tabs"
          items={[
            {
              key: 'general',
              label: 'Detalle del perfil',
              children: (
                <div style={{ paddingTop: 16 }}>
                  <Row gutter={[24, 24]}>
                    <Col span={24}>
                      <div id="section-info" style={{ background: '#fff', padding: 20, borderRadius: 12, border: '1px solid #d9d9d9' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                          <Title level={5} style={{ margin: 0 }}>Información General</Title>
                        </div>
                        <div style={{ marginBottom: 16 }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>Descripción</Text>
                          <div style={{ marginTop: 4 }}>
                            <Text>{profile.description || 'Sin descripción'}</Text>
                          </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: version === 'final' ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)', gap: 24 }}>
                          <div>
                            <Text type="secondary" style={{ fontSize: 12 }}>Tipo de Perfil</Text>
                            <div style={{ marginTop: 4 }}>
                              <Text strong>{isSystem ? 'Sistema (Predefinido)' : 'Personalizado'}</Text>
                            </div>
                          </div>
                          {version === 'final' && (
                            <div>
                              <Text type="secondary" style={{ fontSize: 12 }}>Visibilidad</Text>
                              <div style={{ marginTop: 4 }}>
                                <span style={{ color: profile.status === 'active' ? '#3F3F3F' : '#bfbfbf' }}>
                                  {profile.status === 'active' ? 'Visible' : 'Oculto'}
                                </span>
                              </div>
                            </div>
                          )}
                          <div>
                            <Text type="secondary" style={{ fontSize: 12 }}>Fecha de creación</Text>
                            <div style={{ marginTop: 4 }}>
                              <Text>{new Date(profile.createdAt).toLocaleDateString()}</Text>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Col>

                    <Col span={24}>
                      <div id="section-permissions" style={{ background: '#fff', padding: 20, borderRadius: 12, border: '1px solid #d9d9d9' }}>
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
                  <div style={{ background: '#fff', padding: 0, borderRadius: 12, border: '1px solid #d9d9d9', overflow: 'hidden' }}>
                    {usersLoading ? (
                      <div style={{ padding: 40, textAlign: 'center' }}>
                        <Spin />
                      </div>
                    ) : (
                      <Table 
                        dataSource={paginatedUsers}
                        rowKey="id"
                        pagination={false}
                        className="users-table"
                        columns={[
                          { 
                            title: 'Nombre', 
                            dataIndex: 'name', 
                            key: 'name',
                            width: '35%',
                            ellipsis: true,
                            render: (name: string, record: any) => {
                              const displayName = record.status === 'pending' ? record.email : name;
                              return (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, overflow: 'hidden' }}>
                                  <Avatar 
                                    size="small"
                                    src={record.avatar}
                                    icon={!record.avatar ? <UserOutlined /> : undefined}
                                    style={{ 
                                      flexShrink: 0,
                                      ...((!record.avatar) ? { backgroundColor: '#f0f0f0', color: '#bfbfbf' } : {})
                                    }}
                                  />
                                  <Link 
                                    to={`/usuarios/${record.id}`} 
                                    style={{ 
                                      color: '#1867FF', 
                                      fontWeight: 500,
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                      flex: 1,
                                      minWidth: 0
                                    }}
                                    title={displayName}
                                  >
                                    {displayName}
                                  </Link>
                                </div>
                              );
                            }
                          },
                          { title: 'Email', dataIndex: 'email', key: 'email', width: '35%' },
                          { 
                            title: 'Estado', 
                            dataIndex: 'status', 
                            key: 'status',
                            width: '15%',
                            render: (s: string) => {
                              let bgColor = '#f5f5f5';
                              let textColor = '#8c8c8c';
                              let text = 'Desactivado';
                              if (s === 'active') { 
                                bgColor = '#f6ffed'; 
                                textColor = '#52c41a'; 
                                text = 'Activo'; 
                              } else if (s === 'pending') { 
                                bgColor = '#fffbe6'; 
                                textColor = '#faad14'; 
                                text = 'Pendiente'; 
                              }
                              return (
                                <span style={{ 
                                  padding: '4px 12px', 
                                  borderRadius: 16, 
                                  backgroundColor: bgColor, 
                                  color: textColor,
                                  fontSize: 13,
                                  fontWeight: 500
                                }}>
                                  {text}
                                </span>
                              );
                            }
                          },
                          { 
                            title: 'Último acceso', 
                            dataIndex: 'lastAccess',
                            key: 'lastAccess',
                            width: '15%',
                            render: (d: string, record: any) => {
                              if (record.status === 'pending') return '--';
                              return d ? new Date(d).toLocaleDateString() : '-';
                            }
                          },
                        ]}
                      />
                    )}
                  </div>
                  {users.length > 0 && (
                    <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center' }}>
                      <CustomPagination
                        current={usersCurrentPage}
                        pageSize={usersPageSize}
                        total={users.length}
                        onChange={(page) => setUsersCurrentPage(page)}
                        itemName="Usuarios"
                      />
                    </div>
                  )}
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
