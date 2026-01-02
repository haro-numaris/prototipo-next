import React, { useState } from 'react';
import { Typography, Card, Button, Table, Tag, Space, Avatar } from 'antd';
import { PlusOutlined, GlobalOutlined, StopOutlined, EditOutlined, MoreOutlined } from '@ant-design/icons';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { ScopeFormDrawer } from '../../components/config/ScopeFormDrawer';

const { Title, Paragraph, Text } = Typography;

// Mock data for scopes
const MOCK_SCOPES = [
  { 
    id: '1', 
    name: 'Organización Completa', 
    description: 'Acceso total a todos los recursos sin restricciones.',
    strategy: 'inclusive',
    tags: [],
    color: '#52c41a'
  },
  { 
    id: '2', 
    name: 'Zona Norte', 
    description: 'Limitado a unidades y operaciones en la región norte.',
    strategy: 'exclusive',
    tags: ['Zona Norte'],
    color: '#1890ff'
  },
  { 
    id: '3', 
    name: 'Flota Premium', 
    description: 'Acceso exclusivo a vehículos de gama alta.',
    strategy: 'exclusive',
    tags: ['Flota Premium'],
    color: '#722ed1'
  }
];

const VisibilityScope: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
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
          <Space direction="vertical" size={0}>
            <Text strong>{record.name}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>{record.description}</Text>
          </Space>
        </Space>
      )
    },
    {
      title: 'Estrategia',
      dataIndex: 'strategy',
      key: 'strategy',
      render: (strategy: string) => (
        strategy === 'inclusive' 
          ? <Tag icon={<GlobalOutlined />} color="success">Abierto por defecto</Tag>
          : <Tag icon={<StopOutlined />} color="blue">Cerrado por defecto</Tag>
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
      render: () => (
        <Button type="text" icon={<EditOutlined />} onClick={() => setDrawerOpen(true)} />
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
            onClick: () => setDrawerOpen(true),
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

      <ScopeFormDrawer 
        open={drawerOpen} 
        onClose={() => setDrawerOpen(false)} 
      />
    </div>
  );
};

export default VisibilityScope;
