import React, { useState } from 'react';
import { 
  Table, Tabs, Input, Button, Tag, Space, Typography, Badge, Pagination 
} from 'antd';
import { SearchOutlined, PlusOutlined, MoreOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { INITIAL_DATA, Profile } from '../../lib/mockData';

const { Title } = Typography;

const ProfilesList: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('my-profiles');
  const [profiles] = useState<Profile[]>(INITIAL_DATA.profiles);
  const [searchText, setSearchText] = useState('');

  // Filter profiles based on tab and search
  const filteredProfiles = profiles.filter(profile => {
    const matchesTab = activeTab === 'system' 
      ? profile.type === 'system'
      : profile.type === 'custom'; // "My Profiles" shows custom ones
    
    const matchesSearch = profile.name.toLowerCase().includes(searchText.toLowerCase());
    
    return matchesTab && matchesSearch;
  });

  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name',
      width: '20%',
      render: (text: string) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: 'Descripción',
      dataIndex: 'description',
      key: 'description',
      width: '30%',
      render: (text: string) => <span style={{ color: '#666' }}>{text}</span>,
    },
    {
      title: 'Permisos',
      key: 'permissions',
      width: '15%',
      render: (_: any, record: Profile) => (
        <Space direction="vertical" size={0}>
          <span style={{ fontSize: 13 }}>
            {record.id === 'sys-admin' ? 'Acceso completo' : 'Acceso limitado'}
          </span>
          <a style={{ fontSize: 12 }}>Ver permisos</a>
        </Space>
      ),
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      width: '10%',
      render: (status: string) => (
        <Badge 
          status={status === 'active' ? 'success' : 'default'} 
          text={status === 'active' ? 'Activo' : 'Desactivado'} 
          style={{ color: status === 'active' ? undefined : '#999' }}
        />
      ),
    },
    {
      title: 'Usuarios asignados',
      dataIndex: 'userCount',
      key: 'userCount',
      width: '15%',
    },
    {
      title: '',
      key: 'actions',
      width: '10%',
      align: 'right' as const,
      render: (_: any, record: Profile) => (
        <Button 
          type="text" 
          icon={<MoreOutlined />} 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/config/perfiles/${record.id}`);
          }}
        />
      ),
    },
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 8, minHeight: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Perfiles</Title>
        <Space>
          <Input 
            placeholder="Buscar perfil" 
            prefix={<SearchOutlined style={{ color: '#ccc' }} />} 
            style={{ width: 250 }}
            onChange={e => setSearchText(e.target.value)}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/config/perfiles/new')}>
            Crear perfil
          </Button>
        </Space>
      </div>

      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab}
        items={[
          { key: 'my-profiles', label: 'Mis perfiles' },
          { key: 'system', label: 'Perfiles del sistema' },
        ]}
        style={{ marginBottom: 16 }}
      />

      <Table 
        columns={columns} 
        dataSource={filteredProfiles} 
        rowKey="id"
        pagination={{ 
          position: ['bottomCenter'], 
          defaultPageSize: 10,
          showSizeChanger: false,
          showTotal: (total, range) => `${range[0]}-${range[1]} de ${total} Perfiles`
        }}
        onRow={(record) => ({
          onClick: () => navigate(`/config/perfiles/${record.id}`),
          style: { cursor: 'pointer' }
        })}
      />
    </div>
  );
};

export default ProfilesList;
