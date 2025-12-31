import React, { useState } from 'react';
import { 
  Table, Input, Button, Space, Typography, Badge, ConfigProvider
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
      width: '20%',
      render: (text: string) => (
        <span style={{ fontWeight: 500, color: '#1890ff', cursor: 'pointer' }}>
          {text}
        </span>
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
      render: (_: any, record: Profile) => (
        <span style={{ fontSize: 13, color: '#666' }}>
            {record.id === 'sys-admin' ? 'Acceso completo' : 'Acceso limitado'}
        </span>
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
      render: (count: number) => <span style={{ color: '#666' }}>{count}</span>
    },
    {
      title: '',
      key: 'actions',
      width: '10%',
      align: 'right' as const,
      render: (_: any, record: Profile) => (
        <Button 
          type="text" 
          icon={<MoreOutlined style={{ fontSize: 18, color: '#999' }} />} 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/usuarios/perfiles/${record.id}`);
          }}
        />
      ),
    },
  ];

  return (
    <div style={{ background: '#fff', minHeight: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0, fontWeight: 600 }}>Perfiles</Title>
        <Space>
           {/* Search removed from header if mimicking strictly the screenshot layout which has search usually inside or separate, 
               but for usability keeping it or adjusting? 
               The screenshot shows "Unidades" header and "Crear Unidad" button. 
               The table usually has filters. Let's keep search but maybe style it cleaner.
           */}
          <Button type="primary" onClick={() => navigate('/usuarios/perfiles/new')} style={{ borderRadius: 6 }}>
            Crear perfil
          </Button>
        </Space>
      </div>

      <ConfigProvider
        theme={{
          components: {
            Table: {
              headerBg: '#fff', // White header
              headerColor: '#333',
              headerSplitColor: 'transparent', // Remove split lines
              rowHoverBg: '#fafafa',
              cellPaddingBlock: 16, // Comfortable spacing
              headerFontWeight: 600,
            }
          }
        }}
      >
        <Table 
          columns={columns} 
          dataSource={filteredProfiles} 
          rowKey="id"
          pagination={{ 
            position: ['bottomCenter'], 
            defaultPageSize: 10,
            showSizeChanger: false,
            showTotal: (total, range) => `${range[0]}-${range[1]} de ${total} Perfiles`,
            style: { marginTop: 24, color: '#666' }
          }}
          onRow={(record) => ({
            onClick: () => navigate(`/usuarios/perfiles/${record.id}`),
            style: { cursor: 'pointer' }
          })}
        />
      </ConfigProvider>
    </div>
  );
};

export default ProfilesList;
