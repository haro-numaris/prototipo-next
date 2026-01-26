import React, { useState } from 'react';
import { 
  Table, Input, Select, Tag, Button, Space, Avatar, Badge, Pagination, Dropdown, message, Tooltip, Typography, Spin, Modal, Tabs
} from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { useABTest } from '../../lib/abTestContext';
import { 
  SearchOutlined, 
  UserAddOutlined, 
  SettingOutlined,
  UserOutlined,
  MoreOutlined,
  StopOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  SendOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  ExperimentOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersAPI, profilesAPI } from '../../lib/api';
import { useAuthStore } from '../../lib/authStore';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { TableConfigIcon } from '../../components/common/CustomIcons';
import { CustomPagination } from '../../components/common/CustomPagination';
import { createColumnFilter } from '../../components/common/ColumnFilter';
import { TableEmptyState } from '../../components/common/TableEmptyState';
import { ColumnCustomizer, ColumnConfig } from '../../components/common/ColumnCustomizer';

const { Option } = Select;
const { Text } = Typography;

interface User {
  id: string;
  name: string;
  email: string;
  profileId: string;
  status: 'active' | 'pending' | 'inactive';
  lastAccess: string;
  createdAt: string;
  visibilityScope: 'full' | 'restricted';
  tags: string[];
  isOwner?: boolean;
  avatar?: string;
}


const UsersList: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const { version } = useABTest();
  
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [profileFilter, setProfileFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [activeTab, setActiveTab] = useState<string>('users');
  const [columnCustomizerOpen, setColumnCustomizerOpen] = useState(false);
  const [columnConfigUsers, setColumnConfigUsers] = useState<ColumnConfig[]>([
    { key: 'name', title: 'Nombre', visible: true, pinned: true },
    { key: 'email', title: 'Email', visible: true },
    { key: 'profile', title: 'Perfil', visible: true },
    { key: 'status', title: 'Estado', visible: true },
    { key: 'scope', title: 'Acceso', visible: true },
    { key: 'lastAccess', title: 'Último acceso', visible: true },
    { key: 'invitationDate', title: 'Fecha de invitación', visible: false },
  ]);
  const [columnConfigInvitations, setColumnConfigInvitations] = useState<ColumnConfig[]>([
    { key: 'name', title: 'Nombre', visible: true, pinned: true },
    { key: 'email', title: 'Email', visible: true },
    { key: 'profile', title: 'Perfil', visible: true },
    { key: 'scope', title: 'Acceso', visible: true },
    { key: 'invitationDate', title: 'Fecha de invitación', visible: true },
    { key: 'status', title: 'Estado', visible: false },
    { key: 'lastAccess', title: 'Último acceso', visible: false },
  ]);
  
  const columnConfig = activeTab === 'invitations' ? columnConfigInvitations : columnConfigUsers;
  const setColumnConfig = activeTab === 'invitations' ? setColumnConfigInvitations : setColumnConfigUsers;

  // Fetch users
  const { data: users = [], isLoading, error } = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: usersAPI.list
  });

  // Fetch profiles for filter
  const { data: profiles = [] } = useQuery({
    queryKey: ['profiles'],
    queryFn: profilesAPI.list
  });

  // Mutations
  const updateUserMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) => usersAPI.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (error: any) => {
      message.error(error.message || 'Error al actualizar usuario');
    }
  });

  const deleteUserMutation = useMutation({
    mutationFn: (id: string) => usersAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      message.success('Usuario eliminado');
    },
    onError: (error: any) => {
      message.error(error.message || 'Error al eliminar usuario');
    }
  });

  const filteredUsers = users
    .filter(user => {
      const matchSearch = (user.name || '').toLowerCase().includes(searchText.toLowerCase()) || 
                          (user.email || '').toLowerCase().includes(searchText.toLowerCase());
      const matchStatus = statusFilter === 'all' || user.status === statusFilter;
      const matchProfile = profileFilter === 'all' || user.profileId === profileFilter;
      
      return matchSearch && matchStatus && matchProfile;
    })
    .sort((a, b) => {
      const statusOrder: Record<string, number> = { active: 0, pending: 1, expired: 2, inactive: 3 };
      const statusDiff = statusOrder[a.status] - statusOrder[b.status];
      if (statusDiff !== 0) return statusDiff;
      return a.name.localeCompare(b.name);
    });

  const paginatedUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const isOwnerUser = (record: User) => record.profileId === 'sys-owner';

  const getRowActions = (record: User) => {
    if (record.status === 'pending') {
      return {
        items: [
          {
            key: 'resend',
            label: 'Reenviar invitación',
            icon: <SendOutlined />,
            onClick: () => {
              message.success('Invitación reenviada');
            }
          },
          { type: 'divider' as const },
          {
            key: 'cancel',
            label: 'Cancelar invitación',
            icon: <CloseCircleOutlined />,
            danger: true,
            onClick: () => {
              Modal.confirm({
                title: '¿Cancelar invitación?',
                icon: <ExclamationCircleOutlined />,
                content: `Se cancelará la invitación para "${record.name}". Esta acción no se puede deshacer.`,
                okText: 'Cancelar invitación',
                okButtonProps: { danger: true, style: { color: 'white' } },
                cancelText: 'Volver',
                onOk: () => {
                  deleteUserMutation.mutate(record.id);
                }
              });
            }
          },
        ]
      };
    }
    
    // Owner users cannot be deactivated or deleted
    if (isOwnerUser(record)) {
      return {
        items: []
      };
    }
    
    return {
      items: [
        {
          key: 'toggle',
          label: record.status === 'active' ? 'Desactivar' : 'Activar',
          icon: record.status === 'active' ? <StopOutlined /> : <CheckCircleOutlined />,
          onClick: () => {
            if (record.status === 'active') {
              Modal.confirm({
                title: '¿Desactivar usuario?',
                icon: <ExclamationCircleOutlined />,
                content: `El usuario "${record.name}" no podrá acceder al sistema mientras esté desactivado.`,
                okText: 'Desactivar',
                cancelText: 'Cancelar',
                onOk: () => {
                  updateUserMutation.mutate(
                    { id: record.id, updates: { status: 'inactive' } },
                    {
                      onSuccess: () => {
                        message.success('Usuario desactivado');
                      }
                    }
                  );
                }
              });
            } else {
              updateUserMutation.mutate(
                { id: record.id, updates: { status: 'active' } },
                {
                  onSuccess: () => {
                    message.success('Usuario activado');
                  }
                }
              );
            }
          }
        },
        { type: 'divider' as const },
        {
          key: 'delete',
          label: 'Eliminar',
          icon: <DeleteOutlined />,
          danger: true,
          onClick: () => {
            Modal.confirm({
              title: '¿Eliminar usuario?',
              icon: <ExclamationCircleOutlined />,
              content: `Se eliminará permanentemente a "${record.name}". Esta acción no se puede deshacer.`,
              okText: 'Eliminar',
              okButtonProps: { danger: true, style: { color: 'white' } },
              cancelText: 'Cancelar',
              onOk: () => {
                deleteUserMutation.mutate(record.id);
              }
            });
          }
        },
      ]
    };
  };

  const columns = [
    {
      title: 'Nombre',
      key: 'name',
      width: '22%',
      ellipsis: true,
      sorter: (a: User, b: User) => a.name.localeCompare(b.name),
      render: (_: any, record: User) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', overflow: 'hidden', minWidth: 0 }}>
          <Avatar 
            size="small" 
            src={record.avatar} 
            icon={!record.avatar ? <UserOutlined /> : undefined} 
            style={!record.avatar ? { backgroundColor: '#f0f0f0', color: '#bfbfbf', flexShrink: 0 } : { flexShrink: 0 }} 
          />
            <a 
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/usuarios/${record.id}`);
              }}
              style={{ 
                color: '#1867FF', 
                fontWeight: 500,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                flex: 1,
                minWidth: 0
              }}
              title={record.status === 'pending' ? record.email : record.name}
            >
            {record.status === 'pending' ? record.email : record.name}
          </a>
        </div>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: '28%',
      sorter: (a: User, b: User) => a.email.localeCompare(b.email),
      render: (text: string) => <span style={{ color: '#3F3F3F' }}>{text}</span>,
    },
    {
      title: 'Perfil',
      dataIndex: 'profileId',
      key: 'profile',
      width: activeTab === 'invitations' ? '18%' : '22%',
      filterDropdown: createColumnFilter(
        'Perfil',
        profiles.map((p: any) => ({ label: p.name, value: p.id }))
      ),
      onFilter: (value: any, record: User) => record.profileId === value,
      sorter: (a: User, b: User) => a.profileId.localeCompare(b.profileId),
      render: (profileId: string, record: User) => {
        const isOwner = record.isOwner || profileId === 'sys-owner';
        const displayName = isOwner ? 'Administrador' : (profiles.find((p: any) => p.id === profileId)?.name || profileId);
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ 
              color: '#3F3F3F',
              fontSize: 13
            }}>
              {displayName}
            </span>
            {isOwner && (
              <Tag color="gold" style={{ margin: 0, fontSize: 11 }}>Propietario</Tag>
            )}
          </div>
        );
      }
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      width: '12%',
      hidden: activeTab === 'invitations',
      filterDropdown: createColumnFilter(
        'Estado',
        [
          { label: 'Activo', value: 'active' },
          { label: 'Pendiente', value: 'pending' },
          { label: 'Inactivo', value: 'inactive' },
        ]
      ),
      onFilter: (value: any, record: User) => record.status === value,
      sorter: (a: User, b: User) => a.status.localeCompare(b.status),
      render: (status: string) => {
        const statusConfig: Record<string, { color: string; bg: string; border: string; label: string }> = {
          active: { color: '#389e0d', bg: '#f6ffed', border: '#b7eb8f', label: 'Activo' },
          pending: { color: '#d48806', bg: '#fffbe6', border: '#ffe58f', label: 'Pendiente' },
          inactive: { color: '#595959', bg: '#f5f5f5', border: '#d9d9d9', label: 'Inactivo' },
        };
        const config = statusConfig[status] || statusConfig.inactive;
        return (
          <span style={{ 
            color: config.color,
            background: config.bg,
            padding: '2px 8px',
            borderRadius: 8,
            fontSize: 12,
            border: `1px solid ${config.border}`
          }}>
            {config.label}
          </span>
        );
      }
    },
    {
      title: 'Acceso',
      dataIndex: 'visibilityScope',
      key: 'scope',
      width: '14%',
      filterDropdown: createColumnFilter(
        'Acceso',
        [
          { label: 'Global', value: 'full' },
          { label: 'Limitado', value: 'restricted' },
        ]
      ),
      onFilter: (value: any, record: User) => record.visibilityScope === value,
      sorter: (a: User, b: User) => a.visibilityScope.localeCompare(b.visibilityScope),
      render: (scope: string) => {
        const isGlobal = scope === 'full';
        return (
          <span style={{ 
            color: isGlobal ? '#1867FF' : '#faad14',
            background: isGlobal ? '#e6f7ff' : '#fff7e6',
            padding: '2px 8px',
            borderRadius: 8,
            fontSize: 12,
            border: `1px solid ${isGlobal ? '#91d5ff' : '#ffd591'}`
          }}>
            {isGlobal ? 'Global' : 'Limitado'}
          </span>
        );
      }
    },
    {
      title: activeTab === 'invitations' ? 'Fecha de invitación' : 'Último acceso',
      dataIndex: activeTab === 'invitations' ? 'createdAt' : 'lastAccess',
      key: activeTab === 'invitations' ? 'invitationDate' : 'lastAccess',
      width: activeTab === 'invitations' ? '18%' : '16%',
      sorter: (a: User, b: User) => {
        const dateA = activeTab === 'invitations' ? a.createdAt : a.lastAccess;
        const dateB = activeTab === 'invitations' ? b.createdAt : b.lastAccess;
        return new Date(dateA).getTime() - new Date(dateB).getTime();
      },
      render: (date: string) => (
        <span style={{ color: '#8c8c8c' }}>
          {date ? new Date(date).toLocaleDateString() : '--'}
        </span>
      ),
    },
    {
      title: (
        <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <ColumnCustomizer
            open={columnCustomizerOpen}
            onClose={() => setColumnCustomizerOpen(false)}
            columns={columnConfig}
            onApply={setColumnConfig}
          >
            <div 
              onClick={(e) => {
                e.stopPropagation();
                setColumnCustomizerOpen(true);
              }}
              style={{ cursor: 'pointer' }}
            >
              <TableConfigIcon style={{ fontSize: 16, color: '#bfbfbf' }} />
            </div>
          </ColumnCustomizer>
        </div>
      ),
      key: 'actions',
      width: 48,
      fixed: 'right' as const,
      render: () => null,
    },
  ];

  if (error) {
    return (
      <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <Text type="danger">Error al cargar usuarios: {(error as Error).message}</Text>
      </div>
    );
  }

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title="Usuarios" 
          searchBar={
            version === 'final' ? (
              <Input 
                placeholder="Buscar usuario..." 
                prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />} 
                style={{ width: 240 }}
                onChange={e => setSearchText(e.target.value)}
              />
            ) : undefined
          }
          primaryAction={{
            label: 'Invitar usuario',
            onClick: () => navigate('/usuarios/invite'),
            icon: <UserAddOutlined />
          }}
        />
      </div>
      
      <div style={{ padding: '0 24px 24px 24px' }}>
        <Tabs
          activeKey={activeTab}
          onChange={(key) => {
            setActiveTab(key);
            setCurrentPage(1);
          }}
          items={[
            { key: 'users', label: 'Usuarios' },
            { key: 'invitations', label: 'Invitados' }
          ]}
          style={{ marginBottom: 0, marginTop: -8 }}
        />
        
        <ModulePanel padding={0}>
          <Spin spinning={isLoading}>
            <Table 
              className="module-table"
              columns={columns.filter((col: any) => !col.hidden)} 
              dataSource={
                activeTab === 'users' 
                  ? paginatedUsers
                      .filter(u => u.status === 'active' || u.status === 'inactive')
                      .sort((a, b) => {
                        if (a.status === 'inactive' && b.status !== 'inactive') return 1;
                        if (a.status !== 'inactive' && b.status === 'inactive') return -1;
                        return a.name.localeCompare(b.name);
                      })
                  : paginatedUsers.filter(u => u.status === 'pending')
              } 
              rowKey="id"
              pagination={false}
              locale={{
                emptyText: (
                  <TableEmptyState 
                    title={activeTab === 'invitations' ? 'No hay invitaciones' : 'No hay usuarios'}
                    description={activeTab === 'invitations' ? 'No se han enviado invitaciones pendientes.' : 'No se encontraron usuarios.'}
                  />
                )
              }}
              onRow={(record) => ({
                onClick: () => navigate(`/usuarios/${record.id}`),
                style: { cursor: 'pointer' }
              })}
            />
          </Spin>
        </ModulePanel>
        <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
          <CustomPagination
            current={currentPage}
            pageSize={pageSize}
            total={
              activeTab === 'users' 
                ? filteredUsers.filter(u => u.status === 'active' || u.status === 'inactive').length
                : filteredUsers.filter(u => u.status === 'pending').length
            }
            onChange={(page) => setCurrentPage(page)}
            itemName={activeTab === 'users' ? 'Usuarios' : 'Invitados'}
          />
        </div>
      </div>
    </div>
  );
};

export default UsersList;
