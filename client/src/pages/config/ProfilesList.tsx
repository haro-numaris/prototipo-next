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
          <a style={{ fontSize: 12, color: '#1890ff' }}>Ver permisos</a>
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
          icon={<MoreOutlined style={{ color: '#8c8c8c' }} />} 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/usuarios/perfiles/${record.id}`);
          }}
        />
      ),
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
