import React, { useState } from 'react';
import { 
  Table, Input, Button, Tag, Space, Typography, Avatar, Tooltip, Select 
} from 'antd';
import { 
  SearchOutlined, 
  UserAddOutlined, 
  MoreOutlined, 
  UserOutlined 
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { INITIAL_DATA, User } from '../../lib/mockData';

const { Title, Text } = Typography;
const { Option } = Select;

const UsersList: React.FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>(INITIAL_DATA.users);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [profileFilter, setProfileFilter] = useState<string>('all');

  const filteredUsers = users.filter(user => {
    const matchSearch = user.name.toLowerCase().includes(searchText.toLowerCase()) || 
                        user.email.toLowerCase().includes(searchText.toLowerCase());
    const matchStatus = statusFilter === 'all' || user.status === statusFilter;
    const matchProfile = profileFilter === 'all' || user.profileId === profileFilter;
    
    return matchSearch && matchStatus && matchProfile;
  });

  const columns = [
    {
      title: 'Usuario',
      key: 'user',
      render: (_: any, record: User) => (
        <Space>
          <Avatar icon={<UserOutlined />} src={undefined} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <Text strong>{record.name}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>{record.email}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Perfil',
      dataIndex: 'profileId',
      key: 'profile',
      render: (profileId: string) => {
        const profile = INITIAL_DATA.profiles.find(p => p.id === profileId);
        return <Tag>{profile?.name || profileId}</Tag>;
      }
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        let color = 'default';
        let text = 'Desconocido';
        switch (status) {
          case 'active': color = 'success'; text = 'Activo'; break;
          case 'pending': color = 'warning'; text = 'Pendiente'; break;
          case 'inactive': color = 'error'; text = 'Desactivado'; break;
        }
        return <BadgeStatus status={status as any} text={text} />;
      }
    },
    {
      title: 'Último acceso',
      dataIndex: 'lastAccess',
      key: 'lastAccess',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Alcance',
      dataIndex: 'visibilityScope',
      key: 'scope',
      render: (scope: string) => (
        <Tag color={scope === 'full' ? 'blue' : 'orange'}>
          {scope === 'full' ? 'Total' : 'Restringido'}
        </Tag>
      )
    },
    {
      title: '',
      key: 'actions',
      render: (_: any, record: User) => (
        <Button 
          type="text" 
          icon={<MoreOutlined />} 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/config/usuarios/${record.id}`);
          }}
        />
      ),
    },
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>Usuarios</Title>
        <Space>
          <Input 
            placeholder="Buscar usuario" 
            prefix={<SearchOutlined style={{ color: '#ccc' }} />} 
            style={{ width: 250 }}
            onChange={e => setSearchText(e.target.value)}
          />
          <Button type="primary" icon={<UserAddOutlined />} onClick={() => navigate('/config/usuarios/invite')}>
            Invitar usuario
          </Button>
        </Space>
      </div>

      <Space style={{ marginBottom: 16 }}>
        <Select defaultValue="all" style={{ width: 150 }} onChange={setStatusFilter}>
          <Option value="all">Todos los estados</Option>
          <Option value="active">Activos</Option>
          <Option value="pending">Pendientes</Option>
          <Option value="inactive">Desactivados</Option>
        </Select>
        <Select defaultValue="all" style={{ width: 200 }} onChange={setProfileFilter}>
          <Option value="all">Todos los perfiles</Option>
          {INITIAL_DATA.profiles.map(p => (
            <Option key={p.id} value={p.id}>{p.name}</Option>
          ))}
        </Select>
      </Space>

      <Table 
        columns={columns} 
        dataSource={filteredUsers} 
        rowKey="id"
        onRow={(record) => ({
          onClick: () => navigate(`/config/usuarios/${record.id}`),
          style: { cursor: 'pointer' }
        })}
      />
    </div>
  );
};

// Helper for status badge style
const BadgeStatus = ({ status, text }: { status: 'active' | 'pending' | 'inactive', text: string }) => {
  const colors = {
    active: '#52c41a',
    pending: '#faad14',
    inactive: '#ff4d4f'
  };
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: colors[status] }} />
      {text}
    </span>
  );
};

export default UsersList;
