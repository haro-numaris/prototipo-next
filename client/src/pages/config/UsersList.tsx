import React, { useState } from 'react';
import { 
  Table, Input, Select, Tag, Button, Space, Avatar, Badge, Pagination
} from 'antd';
import { 
  SearchOutlined, 
  UserAddOutlined, 
  SettingOutlined,
  UserOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { INITIAL_DATA, User } from '../../lib/mockData';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

const { Option } = Select;

const UsersList: React.FC = () => {
  const navigate = useNavigate();
  const [users] = useState<User[]>(INITIAL_DATA.users);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [profileFilter, setProfileFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredUsers = users.filter(user => {
    const matchSearch = user.name.toLowerCase().includes(searchText.toLowerCase()) || 
                        user.email.toLowerCase().includes(searchText.toLowerCase());
    const matchStatus = statusFilter === 'all' || user.status === statusFilter;
    const matchProfile = profileFilter === 'all' || user.profileId === profileFilter;
    
    return matchSearch && matchStatus && matchProfile;
  });

  const paginatedUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const columns = [
    {
      title: 'Nombre',
      key: 'name',
      width: '20%',
      sorter: (a: User, b: User) => a.name.localeCompare(b.name),
      render: (_: any, record: User) => (
        <Space>
          <Avatar 
            size="small" 
            src={record.avatar} 
            icon={!record.avatar ? <UserOutlined /> : undefined} 
            style={!record.avatar ? { backgroundColor: '#f0f0f0', color: '#bfbfbf' } : undefined} 
          />
          <a 
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/usuarios/${record.id}`);
            }}
            style={{ color: '#1890ff', fontWeight: 500 }}
          >
            {record.name}
          </a>
        </Space>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: '25%',
      sorter: (a: User, b: User) => a.email.localeCompare(b.email),
      render: (text: string) => <span style={{ color: '#595959' }}>{text}</span>,
    },
    {
      title: 'Perfil',
      dataIndex: 'profileId',
      key: 'profile',
      width: '15%',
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
      width: '15%',
      filters: [
        { text: 'Activo', value: 'active' },
        { text: 'Pendiente', value: 'pending' },
        { text: 'Desactivado', value: 'inactive' },
      ],
      onFilter: (value: any, record: User) => record.status === value,
      sorter: (a: User, b: User) => a.status.localeCompare(b.status),
      render: (status: string) => {
        let color = '#d9d9d9';
        let text = 'Desconocido';
        switch (status) {
          case 'active': color = '#52c41a'; text = 'Activo'; break;
          case 'pending': color = '#faad14'; text = 'Pendiente'; break;
          case 'inactive': color = '#ff4d4f'; text = 'Desactivado'; break;
        }
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: color }} />
            <span style={{ color: '#595959' }}>{text}</span>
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
        { text: 'Restringido', value: 'restricted' },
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
            {isGlobal ? 'Global' : 'Restringido'}
          </span>
        );
      }
    },
    {
      title: 'Último acceso',
      dataIndex: 'lastAccess',
      key: 'lastAccess',
      width: '15%',
      sorter: (a: User, b: User) => new Date(a.lastAccess).getTime() - new Date(b.lastAccess).getTime(),
      render: (date: string) => <span style={{ color: '#8c8c8c' }}>{new Date(date).toLocaleDateString()}</span>,
    }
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
              scroll={{ y: 'calc(100vh - 280px)' }} // Adjust based on header height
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
