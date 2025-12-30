import React, { useState } from 'react';
import { 
  Table, Input, Button, Space, Typography, Badge
} from 'antd';
import { SearchOutlined, PlusOutlined, MoreOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { INITIAL_DATA, Profile } from '../../lib/mockData';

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
      width: '25%',
      render: (text: string, record: Profile) => (
        <a 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/config/perfiles/${record.id}`);
          }}
          style={{ fontWeight: 500 }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Descripción',
      dataIndex: 'description',
      key: 'description',
      width: '35%',
      render: (text: string) => <span style={{ color: '#6b7280' }}>{text || '-'}</span>,
    },
    {
      title: 'Usuarios asignados',
      dataIndex: 'userCount',
      key: 'userCount',
      width: '20%',
      render: (count: number) => <span style={{ color: '#374151' }}>{count}</span>,
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      width: '15%',
      render: (status: string) => (
        <span style={{ color: status === 'active' ? '#10b981' : '#9ca3af', fontWeight: 500 }}>
          {status === 'active' ? 'Activo' : 'Desactivado'}
        </span>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: '5%',
      align: 'right' as const,
      render: (_: any, record: Profile) => (
        <Button 
          type="text" 
          icon={<MoreOutlined style={{ fontSize: 18, color: '#9ca3af' }} />} 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/config/perfiles/${record.id}`);
          }}
        />
      ),
    },
  ];

  return (
    <div style={{ minHeight: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0, fontWeight: 600, color: '#111827' }}>Perfiles</Title>
        <Button 
          type="primary" 
          size="large"
          onClick={() => navigate('/config/perfiles/new')}
          style={{ paddingLeft: 24, paddingRight: 24 }}
        >
          Crear perfil
        </Button>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, padding: 0, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb' }}>
          <Input 
            placeholder="Buscar..." 
            prefix={<SearchOutlined style={{ color: '#9ca3af' }} />} 
            style={{ width: 300 }}
            bordered={false}
            onChange={e => setSearchText(e.target.value)}
          />
        </div>
        <Table 
          columns={columns} 
          dataSource={filteredProfiles} 
          rowKey="id"
          pagination={{ 
            position: ['bottomRight'], 
            defaultPageSize: 10,
            showSizeChanger: false,
            showTotal: (total, range) => <span style={{ color: '#6b7280' }}>{range[0]}-{range[1]} de {total} Perfiles</span>,
            itemRender: (page, type, originalElement) => {
              if (type === 'prev') return <Button type="text" size="small">Anterior</Button>;
              if (type === 'next') return <Button type="text" size="small">Siguiente</Button>;
              return originalElement;
            }
          }}
          onRow={(record) => ({
            onClick: () => navigate(`/config/perfiles/${record.id}`),
            style: { cursor: 'pointer' }
          })}
        />
      </div>
    </div>
  );
};

export default ProfilesList;
