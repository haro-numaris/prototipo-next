import React, { useState } from 'react';
import { 
  Table, Input, Select, Tag, Button, Space, Avatar, Badge 
} from 'antd';
import { 
  SearchOutlined, 
  UserAddOutlined, 
  SettingOutlined 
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
      key: 'name',
      render: (_: any, record: User) => (
        <a 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/usuarios/${record.id}`);
          }}
          style={{ color: '#1890ff', fontWeight: 500 }}
        >
          {record.name}
        </a>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (text: string) => <span style={{ color: '#595959' }}>{text}</span>,
    },
    {
      title: 'Perfil',
      dataIndex: 'profileId',
      key: 'profile',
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
      title: 'Alcance',
      dataIndex: 'visibilityScope',
      key: 'scope',
      render: (scope: string) => (
        <span style={{ 
          color: scope === 'full' ? '#595959' : '#faad14',
          background: scope === 'full' ? '#f0f0f0' : '#fff7e6',
          padding: '2px 8px',
          borderRadius: 10,
          fontSize: 12
        }}>
          {scope === 'full' ? 'Total' : 'Restringido'}
        </span>
      )
    },
    {
      title: 'Último acceso',
      dataIndex: 'lastAccess',
      key: 'lastAccess',
      render: (date: string) => <span style={{ color: '#8c8c8c' }}>{new Date(date).toLocaleDateString()}</span>,
    },
    {
      title: '',
      key: 'actions',
      width: 50,
      align: 'center' as const,
      render: (_: any, record: User) => (
        <Button 
          type="text" 
          icon={<SettingOutlined style={{ color: '#8c8c8c' }} />} // Using Setting icon similar to slider icon in reference
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/usuarios/${record.id}`);
          }}
        />
      ),
    },
  ];

  return (
    <div className="module-page">
      <ModulePanel>
        <ModulePageHeader 
          title="Usuarios" 
          primaryAction={{
            label: 'Invitar usuario',
            onClick: () => navigate('/usuarios/invite'),
            icon: <UserAddOutlined />
          }}
        >
          {/* Filters Row */}
          <Space size={16} wrap>
             <Select 
                defaultValue="all" 
                style={{ width: 160 }} 
                onChange={setStatusFilter}
                bordered={true}
              >
              <Option value="all">Todos los estados</Option>
              <Option value="active">Activos</Option>
              <Option value="pending">Pendientes</Option>
              <Option value="inactive">Desactivados</Option>
            </Select>
            <Select 
                defaultValue="all" 
                style={{ width: 200 }} 
                onChange={setProfileFilter}
            >
              <Option value="all">Todos los perfiles</Option>
              {INITIAL_DATA.profiles.map(p => (
                <Option key={p.id} value={p.id}>{p.name}</Option>
              ))}
            </Select>
             <Input 
              placeholder="Buscar..." 
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />} 
              style={{ width: 240 }}
              onChange={e => setSearchText(e.target.value)}
            />
          </Space>
        </ModulePageHeader>

        <Table 
          className="module-table"
          columns={columns} 
          dataSource={filteredUsers} 
          rowKey="id"
          pagination={{ 
            position: ['bottomRight'], // Bottom Right per standard usually, or center
            defaultPageSize: 10,
            showSizeChanger: false,
            showTotal: (total, range) => `${range[0]}-${range[1]} de ${total} Usuarios`
          }}
          onRow={(record) => ({
            onClick: () => navigate(`/usuarios/${record.id}`),
            style: { cursor: 'pointer' }
          })}
        />
      </ModulePanel>
    </div>
  );
};

export default UsersList;
