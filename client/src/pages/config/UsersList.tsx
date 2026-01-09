import React, { useState } from 'react';
import { 
  Table, Input, Select, Tag, Button, Space, Avatar, Badge, Pagination, Dropdown, message
} from 'antd';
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
  ClockCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { INITIAL_DATA, User } from '../../lib/mockData';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

const { Option } = Select;

const UsersList: React.FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>(INITIAL_DATA.users);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [profileFilter, setProfileFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  const filteredUsers = users
    .filter(user => {
      const matchSearch = user.name.toLowerCase().includes(searchText.toLowerCase()) || 
                          user.email.toLowerCase().includes(searchText.toLowerCase());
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
              setUsers(prev => prev.filter(u => u.id !== record.id));
              message.success('Invitación cancelada');
            }
          },
        ]
      };
    }
    
    return {
      items: [
        {
          key: 'toggle',
          label: record.status === 'active' ? 'Desactivar' : 'Activar',
          icon: record.status === 'active' ? <StopOutlined /> : <CheckCircleOutlined />,
          onClick: () => {
            setUsers(prev => prev.map(u => 
              u.id === record.id 
                ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } 
                : u
            ));
            message.success(record.status === 'active' ? 'Usuario desactivado' : 'Usuario activado');
          }
        },
        { type: 'divider' as const },
        {
          key: 'delete',
          label: 'Eliminar',
          icon: <DeleteOutlined />,
          danger: true,
          onClick: () => {
            setUsers(prev => prev.filter(u => u.id !== record.id));
            message.success('Usuario eliminado');
          }
        },
      ]
    };
  };

  const columns = [
    {
      title: 'Nombre',
      key: 'name',
      width: '18%',
      sorter: (a: User, b: User) => a.name.localeCompare(b.name),
      render: (_: any, record: User) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, maxWidth: '100%', overflow: 'hidden' }}>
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
              color: '#1890ff', 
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
      width: '22%',
      sorter: (a: User, b: User) => a.email.localeCompare(b.email),
      render: (text: string) => <span style={{ color: '#595959' }}>{text}</span>,
    },
    {
      title: 'Perfil',
      dataIndex: 'profileId',
      key: 'profile',
      width: '13%',
      filters: INITIAL_DATA.profiles.map(p => ({ text: p.name, value: p.id })),
      onFilter: (value: any, record: User) => record.profileId === value,
      sorter: (a: User, b: User) => a.profileId.localeCompare(b.profileId),
      render: (profileId: string) => {
        const profile = INITIAL_DATA.profiles.find(p => p.id === profileId);
        return (
          <span style={{ 
            display: 'inline-block', 
            padding: '2px 8px', 
            background: '#f5f5f5', 
            border: '1px solid #d9d9d9', 
            borderRadius: 4, 
            color: '#595959',
            fontSize: 12
          }}>
            {profile?.name || profileId}
          </span>
        );
      }
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      width: '14%',
      filters: [
        { text: 'Activo', value: 'active' },
        { text: 'Pendiente', value: 'pending' },
        { text: 'Expirado', value: 'expired' },
        { text: 'Desactivado', value: 'inactive' },
      ],
      onFilter: (value: any, record: User) => record.status === value,
      sorter: (a: User, b: User) => a.status.localeCompare(b.status),
      render: (status: string, record: User) => {
        let color = '#d9d9d9';
        let text = 'Desconocido';
        const isExpired = record.isTemporary && record.expiresAt && new Date(record.expiresAt) < new Date();
        const displayStatus = isExpired ? 'expired' : status;
        
        switch (displayStatus) {
          case 'active': 
            if (record.isTemporary) {
              color = '#1890ff'; text = 'Activo Temporal';
            } else {
              color = '#52c41a'; text = 'Activo';
            }
            break;
          case 'pending': color = '#faad14'; text = 'Pendiente'; break;
          case 'expired': color = '#ff4d4f'; text = 'Expirado'; break;
          case 'inactive': color = '#595959'; text = 'Desactivado'; break;
        }
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ color }}>{text}</span>
            {record.isTemporary && (
              <span style={{ color: '#8c8c8c', fontSize: 11 }}>
                {isExpired 
                  ? 'Acceso vencido' 
                  : `Temporal · Expira: ${new Date(record.expiresAt!).toLocaleDateString()}`
                }
              </span>
            )}
          </div>
        );
      }
    },
    {
      title: 'Control de acceso',
      dataIndex: 'visibilityScope',
      key: 'scope',
      width: '15%',
      filters: [
        { text: 'Global', value: 'full' },
        { text: 'Limitado', value: 'restricted' },
      ],
      onFilter: (value: any, record: User) => record.visibilityScope === value,
      sorter: (a: User, b: User) => a.visibilityScope.localeCompare(b.visibilityScope),
      render: (scope: string) => {
        const isGlobal = scope === 'full';
        return (
          <span style={{ 
            color: isGlobal ? '#1890ff' : '#faad14',
            background: isGlobal ? '#e6f7ff' : '#fff7e6',
            padding: '2px 8px',
            borderRadius: 10,
            fontSize: 12,
            border: `1px solid ${isGlobal ? '#91d5ff' : '#ffd591'}`
          }}>
            {isGlobal ? 'Global' : 'Limitado'}
          </span>
        );
      }
    },
    {
      title: 'Último acceso',
      dataIndex: 'lastAccess',
      key: 'lastAccess',
      width: '14%',
      sorter: (a: User, b: User) => new Date(a.lastAccess).getTime() - new Date(b.lastAccess).getTime(),
      render: (date: string) => <span style={{ color: '#8c8c8c' }}>{new Date(date).toLocaleDateString()}</span>,
    },
    {
      title: '',
      key: 'actions',
      width: 48,
      fixed: 'right' as const,
      render: (_: any, record: User) => (
        <Dropdown 
          menu={getRowActions(record)} 
          trigger={['click']} 
          placement="bottomRight"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{ 
              cursor: 'pointer', 
              padding: '4px 8px',
              display: 'flex',
              justifyContent: 'center'
            }}
          >
            <MoreOutlined style={{ fontSize: 16 }} />
          </div>
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title="Usuarios" 
          searchBar={
            <Input 
              placeholder="Buscar..." 
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />} 
              style={{ width: 240 }}
              onChange={e => setSearchText(e.target.value)}
            />
          }
          primaryAction={{
            label: 'Invitar usuario',
            onClick: () => navigate('/usuarios/invite'),
            icon: <UserAddOutlined />
          }}
        />
      </div>
      
      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Table 
              className="module-table"
              columns={columns} 
              dataSource={paginatedUsers} 
              rowKey="id"
              pagination={false}
              scroll={{ y: 'calc(100vh - 280px)' }}
              style={{ flex: 1, overflow: 'hidden' }}
              onRow={(record) => ({
                onClick: () => navigate(`/usuarios/${record.id}`),
                style: { cursor: 'pointer' }
              })}
            />
          </div>
        </ModulePanel>
        <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end', flexShrink: 0 }}>
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredUsers.length}
            onChange={(page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            }}
            showTotal={(total, range) => `${range[0]}-${range[1]} de ${total} Usuarios`}
            showSizeChanger={false}
          />
        </div>
      </div>
    </div>
  );
};

export default UsersList;
