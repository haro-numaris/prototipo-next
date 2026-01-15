import React from 'react';
import { 
  Typography, Button, Dropdown, Tag, Table, Space, Avatar, message, Row, Col, MenuProps, Tabs, Card, Alert, Badge
} from 'antd';
import { 
  EditOutlined, MoreOutlined, UserOutlined, DeleteOutlined, CopyOutlined, LockOutlined, StopOutlined, CheckCircleOutlined, InfoCircleOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { INITIAL_DATA } from '../../lib/mockData';
import { ModulePageHeader } from '../../components/common/ModuleComponents';
import { useProfileStore } from '../../lib/profileStore';
import { useAuth } from '../../lib/authContext';
import { NEW_PERMISSIONS_CATALOG } from '../../constants/permissionsCatalog';

const { Title, Text } = Typography;

const ProfileDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const { getProfile, deleteProfile, toggleStatus, duplicateProfile } = useProfileStore();
  const profile = getProfile(id || '');
  const { currentUser } = useAuth();
  
  if (!profile) {
    navigate('/usuarios/perfiles');
    return null;
  }
  
  const users = INITIAL_DATA.users.filter(u => u.profileId === id);
  const isSystem = profile.type === 'system';
  const isAdmin = currentUser?.isAdmin;

  // Parse permissions
  // Assuming profile.permissions is string[] "module:action"
  // If it's legacy data, we might show empty or try to adapt.
  const permissionsMap: Record<string, string[]> = {};
  if (Array.isArray(profile.permissions)) {
      profile.permissions.forEach((p: any) => {
          if (typeof p === 'string') {
              const [mod, act] = p.split(':');
              if (mod && act) {
                  if (!permissionsMap[mod]) permissionsMap[mod] = [];
                  permissionsMap[mod].push(act);
              }
          }
      });
  }

  const permissionsCount = Object.values(permissionsMap).reduce((acc, curr) => acc + curr.length, 0);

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
    ...(!isSystem && isAdmin ? [
      { type: 'divider' as const },
      { 
        key: 'delete', 
        label: 'Eliminar', 
        danger: true, 
        icon: <DeleteOutlined />, 
        disabled: users.length > 0,
        onClick: handleDelete
      },
    ] : []),
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title={
            <Space>
              {profile.name}
              {isSystem ? (
                <Tag icon={<LockOutlined />} color="purple">Sistema</Tag>
              ) : (
                <Tag color="cyan">Personalizado</Tag>
              )}
            </Space>
          }
          backAction={() => navigate('/usuarios/perfiles')}
          extraAction={
            <Space>
              {!isSystem && isAdmin && (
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
              label: 'Detalles y Permisos',
              children: (
                <div style={{ paddingTop: 16 }}>
                  <Row gutter={[24, 24]}>
                    <Col span={24}>
                      <Card bordered={false} style={{ borderRadius: 8, boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <Title level={5}>Información General</Title>
                                <Text type="secondary">{profile.description || 'Sin descripción'}</Text>
                            </div>
                            <Space size={24}>
                                <div style={{ textAlign: 'right' }}>
                                    <Text type="secondary" style={{ fontSize: 12 }}>Usuarios asignados</Text>
                                    <div style={{ fontSize: 18, fontWeight: 500 }}>{users.length}</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <Text type="secondary" style={{ fontSize: 12 }}>Permisos habilitados</Text>
                                    <div style={{ fontSize: 18, fontWeight: 500 }}>{permissionsCount}</div>
                                </div>
                            </Space>
                        </div>
                      </Card>
                    </Col>

                    <Col span={24}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        {NEW_PERMISSIONS_CATALOG.map(section => {
                            // Filter modules that have at least one permission
                            const activeModules = section.modules.filter(m => 
                                permissionsMap[m.key] && permissionsMap[m.key].length > 0
                            );

                            if (activeModules.length === 0) return null;

                            return (
                                <Card 
                                    key={section.key}
                                    title={section.title}
                                    bordered={false}
                                    style={{ borderRadius: 8, boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}
                                    headStyle={{ borderBottom: '1px solid #f0f0f0' }}
                                >
                                    {activeModules.map(mod => {
                                        const perms = permissionsMap[mod.key];
                                        return (
                                            <div key={mod.key} style={{ padding: '12px 0', borderBottom: '1px solid #f5f5f5' }}>
                                                <Row gutter={16} align="middle">
                                                    <Col span={6}>
                                                        <Text strong>{mod.label}</Text>
                                                    </Col>
                                                    <Col span={18}>
                                                        <Space wrap size={[4, 6]}>
                                                            {perms.map(pVal => {
                                                                const pDef = mod.actions.find(a => a.value === pVal);
                                                                const label = pDef?.label || pVal;
                                                                const isDanger = pDef?.isDanger;
                                                                return (
                                                                    <Tag key={pVal} color={isDanger ? 'red' : 'blue'} style={{ marginRight: 0 }}>
                                                                        {label}
                                                                    </Tag>
                                                                );
                                                            })}
                                                        </Space>
                                                    </Col>
                                                </Row>
                                            </div>
                                        );
                                    })}
                                </Card>
                            );
                        })}
                        
                        {/* Show legacy/unknown permissions if any */}
                        {Object.keys(permissionsMap).some(key => !NEW_PERMISSIONS_CATALOG.some(s => s.modules.some(m => m.key === key))) && (
                            <Alert 
                                type="warning" 
                                showIcon 
                                message="Permisos Legacy Detectados" 
                                description="Este perfil contiene permisos que no corresponden al catálogo actual. Es recomendable editarlo para actualizar su estructura."
                            />
                        )}
                      </div>
                    </Col>
                  </Row>
                </div>
              )
            },
            {
              key: 'users',
              label: `Usuarios (${users.length})`,
              children: (
                <div style={{ paddingTop: 16 }}>
                    <Card bordered={false} bodyStyle={{ padding: 0 }}>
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
                    </Card>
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
