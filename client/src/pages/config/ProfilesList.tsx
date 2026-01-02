import React, { useState } from 'react';
import { 
  Table, Input, Button, Space, Typography, Badge
} from 'antd';
import { SearchOutlined, PlusOutlined, MoreOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { INITIAL_DATA, Profile } from '../../lib/mockData';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

const { Title } = Typography;

const ProfilesList: React.FC = () => {
  const navigate = useNavigate();
  const [profiles] = useState<Profile[]>(INITIAL_DATA.profiles);
  const [searchText, setSearchText] = useState('');

  // Filter profiles based on search
  const filteredProfiles = profiles.filter(profile => {
    return profile.name.toLowerCase().includes(searchText.toLowerCase());
  });

  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name',
      width: '20%',
      sorter: (a: Profile, b: Profile) => a.name.localeCompare(b.name),
      render: (text: string, record: Profile) => (
        <a 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/usuarios/perfiles/${record.id}`);
          }}
          style={{ color: '#1890ff', fontWeight: 500 }}
        >
          {text}
        </a>
      ),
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
      filters: [
        { text: 'Sistema', value: 'system' },
        { text: 'Personalizado', value: 'custom' },
      ],
      onFilter: (value: any, record: Profile) => record.type === value,
      render: (_: any, record: Profile) => (
        <span style={{ fontSize: 13 }}>
          {record.id === 'sys-admin' ? 'Acceso completo' : 'Acceso limitado'}
        </span>
      ),
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      width: '150px',
      filters: [
        { text: 'Activo', value: 'active' },
        { text: 'Desactivado', value: 'inactive' },
      ],
      onFilter: (value: any, record: Profile) => record.status === value,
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
      sorter: (a: Profile, b: Profile) => a.userCount - b.userCount,
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title="Perfiles" 
          searchBar={
            <Input 
              placeholder="Buscar perfil" 
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />} 
              style={{ width: 250 }}
              onChange={e => setSearchText(e.target.value)}
            />
          }
          primaryAction={{
            label: 'Crear perfil',
            onClick: () => navigate('/usuarios/perfiles/new'),
            icon: <PlusOutlined />
          }}
        />
      </div>
      
      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Table 
              className="module-table"
              columns={columns} 
              dataSource={filteredProfiles} 
              rowKey="id"
              pagination={{ 
                position: ['bottomRight'], 
                defaultPageSize: 10,
                showSizeChanger: false,
                showTotal: (total, range) => `${range[0]}-${range[1]} de ${total} Perfiles`,
                style: { padding: '16px 24px' }
              }}
              scroll={{ y: 'calc(100vh - 280px)' }}
              style={{ flex: 1, overflow: 'hidden' }}
              onRow={(record) => ({
                onClick: () => navigate(`/usuarios/perfiles/${record.id}`),
                style: { cursor: 'pointer' }
              })}
            />
          </div>
        </ModulePanel>
      </div>
    </div>
  );
};

export default ProfilesList;
