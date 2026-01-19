import React, { useState } from 'react';
import { Typography, Button, Table, Tag, Space, Avatar, Dropdown, message, Modal, Input } from 'antd';
import { PlusOutlined, CheckCircleOutlined, StopOutlined, MoreOutlined, CopyOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { useScopesStore } from '../../lib/scopesStore';

const { Text, Title } = Typography;

const VisibilityScope: React.FC = () => {
  const navigate = useNavigate();
  const { scopes, addScope, deleteScope } = useScopesStore();
  const [searchText, setSearchText] = useState('');

  const filteredScopes = scopes.filter(scope => 
    scope.name.toLowerCase().includes(searchText.toLowerCase()) ||
    scope.description.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleDuplicate = (record: any) => {
    addScope({
      name: `${record.name} (copia)`,
      description: record.description,
      strategy: record.strategy,
      tags: record.tags || [],
      color: record.color,
      restrictionsByModule: record.restrictionsByModule || {}
    });
    message.success('Regla duplicada');
  };

  const handleDelete = (record: any) => {
    Modal.confirm({
      title: '¿Eliminar regla?',
      content: `Se eliminará la regla "${record.name}". Esta acción no se puede deshacer.`,
      okText: 'Eliminar',
      okButtonProps: { danger: true },
      cancelText: 'Cancelar',
      onOk: () => {
        deleteScope(record.id);
        message.success('Regla eliminada');
      }
    });
  };

  const columns = [
    {
      title: 'Nombre',
      key: 'name',
      sorter: (a: any, b: any) => a.name.localeCompare(b.name),
      render: (_: any, record: any) => (
        <Space size={8}>
          <div style={{ width: 12, height: 12, borderRadius: 3, background: record.color || '#1890ff' }} />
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
    },
    {
      title: '',
      key: 'actions',
      width: 48,
      render: (_: any, record: any) => (
        <Dropdown
          menu={{
            items: [
              { 
                key: 'duplicate', 
                label: 'Duplicar regla', 
                icon: <CopyOutlined />,
                onClick: () => handleDuplicate(record)
              },
              { 
                key: 'delete', 
                label: 'Eliminar', 
                icon: <DeleteOutlined />, 
                danger: true,
                onClick: () => handleDelete(record)
              }
            ]
          }}
          trigger={['click']}
          placement="bottomRight"
        >
          <Button type="text" icon={<MoreOutlined />} style={{ color: '#8c8c8c' }} />
        </Dropdown>
      )
    }
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={4} style={{ margin: 0 }}>Reglas de acceso</Title>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Input 
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Buscar reglas..." 
              allowClear
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 250 }}
            />
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={() => navigate('/usuarios/alcance/new')}
            >
              Nueva regla
            </Button>
          </div>
        </div>
      </div>
      
      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          <Table 
            className="module-table"
            columns={columns}
            dataSource={filteredScopes}
            rowKey="id"
            pagination={false}
          />
        </ModulePanel>
      </div>
    </div>
  );
};

export default VisibilityScope;
