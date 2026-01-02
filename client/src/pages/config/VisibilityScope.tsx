import React, { useState } from 'react';
import { Typography, Button, Table, Tag, Space, Avatar } from 'antd';
import { PlusOutlined, GlobalOutlined, StopOutlined, EditOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

const { Text } = Typography;

// Mock data for scopes
const MOCK_SCOPES = [
  { 
    id: '2', 
    name: 'Zona Norte', 
    description: 'Limitado a unidades y operaciones en la región norte.',
    strategy: 'inclusion',
    tags: ['Zona Norte'],
    color: '#1890ff'
  },
  { 
    id: '3', 
    name: 'Flota Premium', 
    description: 'Acceso exclusivo a vehículos de gama alta.',
    strategy: 'inclusion',
    tags: ['Flota Premium'],
    color: '#722ed1'
  },
  {
    id: '4',
    name: 'Sin Ventas',
    description: 'Acceso global excepto departamento de ventas.',
    strategy: 'exclusion',
    tags: ['Ventas'],
    color: '#faad14'
  }
];

const VisibilityScope: React.FC = () => {
  const navigate = useNavigate();
  const [scopes] = useState(MOCK_SCOPES);

  const columns = [
    {
      title: 'Nombre del Alcance',
      key: 'name',
      render: (_: any, record: any) => (
        <Space>
          <Avatar 
            shape="square" 
            size="small" 
            style={{ backgroundColor: record.color, verticalAlign: 'middle' }}
          >
            {record.name.charAt(0)}
          </Avatar>
          <Text strong>{record.name}</Text>
        </Space>
      )
    },
    {
      title: 'Descripción',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => <Text type="secondary" style={{ fontSize: 13 }}>{text}</Text>
    },
    {
      title: 'Estrategia',
      dataIndex: 'strategy',
      key: 'strategy',
      render: (strategy: string) => (
        strategy === 'inclusion' 
          ? <Tag icon={<GlobalOutlined />} color="success">Inclusión (Permitir)</Tag>
          : <Tag icon={<StopOutlined />} color="default">Exclusión (Ocultar)</Tag>
      )
    },
    {
      title: 'Etiquetas Vinculadas',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: string[]) => (
        tags.length > 0 
          ? <Space size={[0, 4]} wrap>{tags.map(tag => <Tag key={tag}>{tag}</Tag>)}</Space>
          : <Text type="secondary" style={{ fontSize: 12 }}>Sin filtros (Total)</Text>
      )
    },
    {
      title: '',
      key: 'actions',
      width: 50,
      render: (_: any, record: any) => (
        <Button type="text" icon={<EditOutlined />} onClick={() => navigate(`/usuarios/alcance/${record.id}`)} />
      )
    }
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title="Alcance de visibilidad" 
          primaryAction={{
            label: 'Crear Alcance',
            onClick: () => navigate('/usuarios/alcance/new'),
            icon: <PlusOutlined />
          }}
        />
      </div>
      
      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          <Table 
            className="module-table"
            columns={columns}
            dataSource={scopes}
            rowKey="id"
            pagination={false}
          />
        </ModulePanel>
      </div>
    </div>
  );
};

export default VisibilityScope;
