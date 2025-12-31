import React, { useState } from 'react';
import { 
  Table, Input, Button, Tag, Space, Typography, Avatar, Select, ConfigProvider, Badge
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
      title: 'Nombre',
      key: 'user',
      render: (_: any, record: User) => (
        <Space>
           {/* Maybe remove Avatar to look more like the "text-only" list in screenshot if needed, but keeping for User context */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontWeight: 500, color: '#1890ff', cursor: 'pointer' }}>{record.name}</span>
            <span style={{ fontSize: 12, color: '#999' }}>{record.email}</span>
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
        return <span style={{ color: '#666' }}>{profile?.name || profileId}</span>;
      }
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        let text = 'Desconocido';
        let statusType: 'success' | 'warning' | 'error' | 'default' = 'default';
        switch (status) {
          case 'active': statusType = 'success'; text = 'Activo'; break;
          case 'pending': statusType = 'warning'; text = 'Pendiente'; break;
          case 'inactive': statusType = 'error'; text = 'Desactivado'; break;
        }
        return <Badge status={statusType} text={text} style={{ color: '#666' }} />;
      }
    },
    {
      title: 'Último acceso',
      dataIndex: 'lastAccess',
      key: 'lastAccess',
      render: (date: string) => <span style={{ color: '#666' }}>{new Date(date).toLocaleDateString()}</span>,
    },
    {
      title: 'Alcance',
      dataIndex: 'visibilityScope',
      key: 'scope',
      render: (scope: string) => (
        <span style={{ color: '#666' }}>
          {scope === 'full' ? 'Total' : 'Restringido'}
        </span>
      )
    },
    {
      title: '',
      key: 'actions',
      render: (_: any, record: User) => (
        <Button 
          type="text" 
          icon={<MoreOutlined style={{ fontSize: 18, color: '#999' }} />} 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/usuarios/${record.id}`);
          }}
        />
      ),
    },
  ];

  return (
    <div style={{ background: '#fff', minHeight: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0, fontWeight: 600 }}>Usuarios</Title>
        <Space>
          <Button type="primary" icon={<UserAddOutlined />} onClick={() => navigate('/usuarios/invite')} style={{ borderRadius: 6 }}>
            Invitar usuario
          </Button>
        </Space>
      </div>

       {/* Filters */}
       {/* Kept simple for now, can be styled more like the screenshot if needed (screenshot doesn't show filters but typical lists have them) */}
      <Space style={{ marginBottom: 24 }}>
          <Input 
            placeholder="Buscar usuario" 
            prefix={<SearchOutlined style={{ color: '#ccc' }} />} 
            style={{ width: 250, borderRadius: 6 }}
            onChange={e => setSearchText(e.target.value)}
          />
      </Space>

      <ConfigProvider
        theme={{
          components: {
            Table: {
              headerBg: '#fff',
              headerColor: '#333',
              headerSplitColor: 'transparent',
              rowHoverBg: '#fafafa',
              cellPaddingBlock: 16,
              headerFontWeight: 600,
            }
          }
        }}
      >
        <Table 
          columns={columns} 
          dataSource={filteredUsers} 
          rowKey="id"
          pagination={{ 
            position: ['bottomCenter'], 
            defaultPageSize: 10,
            showSizeChanger: false,
            showTotal: (total, range) => `${range[0]}-${range[1]} de ${total} Usuarios`,
            style: { marginTop: 24, color: '#666' }
          }}
          onRow={(record) => ({
            onClick: () => navigate(`/usuarios/${record.id}`),
            style: { cursor: 'pointer' }
          })}
        />
      </ConfigProvider>
    </div>
  );
};

export default UsersList;
