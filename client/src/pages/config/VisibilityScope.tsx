import React from 'react';
import { Typography, Button, Table, Tag, Space, Avatar } from 'antd';
import { PlusOutlined, CheckCircleOutlined, StopOutlined, EditOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { useScopesStore } from '../../lib/scopesStore';

const { Text } = Typography;

const VisibilityScope: React.FC = () => {
  const navigate = useNavigate();
  const scopes = useScopesStore((state) => state.scopes);

  const columns = [
    {
      title: 'Nombre',
      key: 'name',
      sorter: (a: any, b: any) => a.name.localeCompare(b.name),
      render: (_: any, record: any) => (
        <Space>
          <Avatar 
            shape="square" 
            size="small" 
            style={{ backgroundColor: record.color, verticalAlign: 'middle' }}
          >
            {record.name.charAt(0)}
          </Avatar>
          <a onClick={() => navigate(`/usuarios/alcance/${record.id}`)} style={{ fontWeight: 500, color: '#1890ff' }}>
            {record.name}
          </a>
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
      title: 'Tipo',
      dataIndex: 'strategy',
      key: 'strategy',
      filters: [
        { text: 'Acceso permitido', value: 'inclusion' },
        { text: 'Acceso restringido', value: 'exclusion' },
      ],
      onFilter: (value: any, record: any) => record.strategy === value,
      render: (strategy: string) => (
        strategy === 'inclusion' 
          ? <Tag icon={<CheckCircleOutlined />} style={{ color: '#595959', background: '#f5f5f5', borderColor: '#d9d9d9' }}>Acceso permitido</Tag>
          : <Tag icon={<StopOutlined />} color="error">Acceso restringido</Tag>
      )
    }
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title="Control de acceso" 
          primaryAction={{
            label: 'Nuevo control',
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
