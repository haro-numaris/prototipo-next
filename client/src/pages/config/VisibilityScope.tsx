import React, { useState } from 'react';
import { Typography, Button, Table, Tag, Space, Avatar, Dropdown, message, Modal, Input } from 'antd';
import { PlusOutlined, CheckCircleOutlined, StopOutlined, MoreOutlined, CopyOutlined, DeleteOutlined, SearchOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { useScopesStore } from '../../lib/scopesStore';
import { TableConfigIcon } from '../../components/common/CustomIcons';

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
        <a onClick={() => navigate(`/usuarios/alcance/${record.id}`)} style={{ fontWeight: 500, color: '#1867FF' }}>
          {record.name}
        </a>
      )
    },
    {
      title: 'Descripción',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => <Text type="secondary" style={{ fontSize: 13 }}>{text}</Text>
    },
    {
      title: 'Tipo de regla de acceso',
      dataIndex: 'strategy',
      key: 'strategy',
      filters: [
        { text: 'Acceso permitido', value: 'inclusion' },
        { text: 'Acceso restringido', value: 'exclusion' },
      ],
      onFilter: (value: any, record: any) => record.strategy === value,
      render: (strategy: string) => (
        strategy === 'inclusion' 
          ? <span style={{ 
              display: 'inline-block',
              padding: '2px 10px',
              borderRadius: 12,
              backgroundColor: '#f6ffed',
              color: '#52c41a',
              fontSize: 12,
              fontWeight: 500,
              lineHeight: '20px'
            }}>
              <CheckCircleOutlined style={{ marginRight: 6 }} />
              Acceso permitido
            </span>
          : <span style={{ 
              display: 'inline-block',
              padding: '2px 10px',
              borderRadius: 12,
              backgroundColor: '#fff1f0',
              color: '#ff4d4f',
              fontSize: 12,
              fontWeight: 500,
              lineHeight: '20px'
            }}>
              <StopOutlined style={{ marginRight: 6 }} />
              Acceso restringido
            </span>
      )
    },
    {
      title: (
        <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <TableConfigIcon style={{ fontSize: 16, color: '#bfbfbf', cursor: 'pointer' }} />
        </div>
      ),
      key: 'actions',
      width: 48,
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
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
        </div>
      )
    }
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title="Reglas de acceso" 
          searchBar={
            <Input 
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Buscar reglas de acceso..." 
              allowClear
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 250 }}
            />
          }
          primaryAction={{
            label: 'Nueva regla de acceso',
            icon: <PlusOutlined />,
            onClick: () => navigate('/usuarios/alcance/new')
          }}
        />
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
