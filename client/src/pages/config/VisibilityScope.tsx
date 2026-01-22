import React, { useState } from 'react';
import { Typography, Button, Table, Tag, Space, Avatar, Dropdown, message, Modal, Input, Tabs } from 'antd';
import { PlusOutlined, CheckCircleOutlined, StopOutlined, MoreOutlined, CopyOutlined, DeleteOutlined, SearchOutlined, SettingOutlined, PauseCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { usersAPI } from '../../lib/api';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { useScopesStore } from '../../lib/scopesStore';
import { TableConfigIcon } from '../../components/common/CustomIcons';
import { TableEmptyState } from '../../components/common/TableEmptyState';
import { ColumnCustomizer, ColumnConfig } from '../../components/common/ColumnCustomizer';
import { createColumnFilter } from '../../components/common/ColumnFilter';

const { Text, Title } = Typography;

const VisibilityScope: React.FC = () => {
  const navigate = useNavigate();
  const { scopes, addScope, deleteScope, updateScope } = useScopesStore();
  const [searchText, setSearchText] = useState('');
  
  const { data: users = [] } = useQuery({
    queryKey: ['/api/users'],
    queryFn: usersAPI.getAll
  });
  const [activeTab, setActiveTab] = useState<'active' | 'inactive'>('active');
  const [columnCustomizerOpen, setColumnCustomizerOpen] = useState(false);
  const [activeColumnConfig, setActiveColumnConfig] = useState<ColumnConfig[]>([
    { key: 'name', title: 'Nombre', visible: true, pinned: true },
    { key: 'description', title: 'Descripción', visible: true },
    { key: 'createdBy', title: 'Creado por', visible: true },
    { key: 'createdAt', title: 'Fecha de creación', visible: true },
    { key: 'modifiedBy', title: 'Modificado por', visible: false },
    { key: 'modifiedAt', title: 'Fecha de modificación', visible: false },
    { key: 'users', title: 'Usuarios', visible: false },
  ]);
  const [inactiveColumnConfig, setInactiveColumnConfig] = useState<ColumnConfig[]>([
    { key: 'name', title: 'Nombre', visible: true, pinned: true },
    { key: 'description', title: 'Descripción', visible: true },
    { key: 'createdBy', title: 'Creado por', visible: false },
    { key: 'createdAt', title: 'Fecha de creación', visible: false },
    { key: 'modifiedBy', title: 'Modificado por', visible: true },
    { key: 'modifiedAt', title: 'Fecha de modificación', visible: true },
    { key: 'users', title: 'Usuarios', visible: false },
  ]);
  
  const columnConfig = activeTab === 'active' ? activeColumnConfig : inactiveColumnConfig;
  const setColumnConfig = activeTab === 'active' ? setActiveColumnConfig : setInactiveColumnConfig;

  const filteredScopes = scopes.filter(scope => {
    const matchSearch = scope.name.toLowerCase().includes(searchText.toLowerCase()) ||
      scope.description.toLowerCase().includes(searchText.toLowerCase());
    const matchStatus = activeTab === 'active' 
      ? scope.status !== 'inactive' 
      : scope.status === 'inactive';
    return matchSearch && matchStatus;
  });

  const activeCount = scopes.filter(s => s.status !== 'inactive').length;
  const inactiveCount = scopes.filter(s => s.status === 'inactive').length;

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
      okButtonProps: { danger: true, style: { color: 'white' } },
      cancelText: 'Cancelar',
      onOk: () => {
        deleteScope(record.id);
        message.success('Regla eliminada');
      }
    });
  };

  const handleToggleStatus = (record: any) => {
    const newStatus = record.status === 'inactive' ? 'active' : 'inactive';
    
    if (newStatus === 'inactive') {
      const assignedUsers = users.filter((u: any) => 
        u.accessControl?.mode === 'rules' && 
        u.accessControl?.ruleIds?.includes(record.id)
      );
      
      if (assignedUsers.length > 0) {
        Modal.warning({
          title: 'No se puede desactivar la regla',
          icon: <ExclamationCircleOutlined />,
          content: (
            <div>
              <p>Esta regla tiene {assignedUsers.length} usuario{assignedUsers.length > 1 ? 's' : ''} asignado{assignedUsers.length > 1 ? 's' : ''}.</p>
              <p>Debes reasignarlos a otra regla o cambiar su control de acceso antes de desactivarla.</p>
            </div>
          ),
          okText: 'Entendido'
        });
        return;
      }
    }
    
    updateScope(record.id, { status: newStatus });
    message.success(newStatus === 'active' ? 'Regla activada' : 'Regla desactivada');
  };

  const columns = [
    {
      title: 'Nombre',
      key: 'name',
      width: '22%',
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
      ellipsis: true,
      render: (text: string) => (
        <span style={{ 
          color: '#8c8c8c',
          display: 'block',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          maxWidth: 400
        }}>
          {text}
        </span>
      )
    },
    {
      title: 'Creado por',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 150,
      filterDropdown: createColumnFilter(
        'Creado por',
        Array.from(new Set(scopes.map(s => s.createdBy || 'Sistema'))).map(name => ({ label: name, value: name }))
      ),
      onFilter: (value: any, record: any) => (record.createdBy || 'Sistema') === value,
      sorter: (a: any, b: any) => (a.createdBy || 'Sistema').localeCompare(b.createdBy || 'Sistema'),
      render: (text: string) => <span style={{ color: '#3F3F3F', fontSize: 13 }}>{text || 'Sistema'}</span>
    },
    {
      title: 'Fecha de creación',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 170,
      sorter: (a: any, b: any) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime(),
      render: (date: string) => (
        <span style={{ color: '#8c8c8c', fontSize: 13 }}>
          {date ? new Date(date).toLocaleDateString() : '--'}
        </span>
      )
    },
    {
      title: 'Modificado por',
      dataIndex: 'modifiedBy',
      key: 'modifiedBy',
      width: 150,
      render: (text: string) => <span style={{ color: '#3F3F3F', fontSize: 13 }}>{text || '--'}</span>
    },
    {
      title: 'Fecha de modificación',
      dataIndex: 'modifiedAt',
      key: 'modifiedAt',
      width: 190,
      sorter: (a: any, b: any) => new Date(a.modifiedAt || 0).getTime() - new Date(b.modifiedAt || 0).getTime(),
      render: (date: string) => (
        <span style={{ color: '#8c8c8c', fontSize: 13 }}>
          {date ? new Date(date).toLocaleDateString() : '--'}
        </span>
      )
    },
    {
      title: 'Usuarios',
      dataIndex: 'userCount',
      key: 'users',
      width: 110,
      sorter: (a: any, b: any) => (a.userCount || 0) - (b.userCount || 0),
      render: (count: number) => <span style={{ color: '#3F3F3F', fontSize: 13 }}>{count || 0}</span>
    },
    {
      title: (
        <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <ColumnCustomizer
            open={columnCustomizerOpen}
            onClose={() => setColumnCustomizerOpen(false)}
            columns={columnConfig}
            onApply={setColumnConfig}
          >
            <div 
              onClick={(e) => {
                e.stopPropagation();
                setColumnCustomizerOpen(true);
              }}
              style={{ cursor: 'pointer' }}
            >
              <TableConfigIcon style={{ fontSize: 16, color: '#bfbfbf' }} />
            </div>
          </ColumnCustomizer>
        </div>
      ),
      key: 'actions',
      width: 48,
      fixed: 'right' as const,
      render: (_: any, record: any) => {
        const isActive = record.status !== 'inactive';
        return (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Dropdown
              menu={{
                items: [
                  { 
                    key: 'toggle', 
                    label: isActive ? 'Desactivar regla' : 'Activar regla', 
                    icon: isActive ? <PauseCircleOutlined /> : <CheckCircleOutlined />,
                    onClick: () => handleToggleStatus(record)
                  },
                  { 
                    key: 'duplicate', 
                    label: 'Duplicar regla', 
                    icon: <CopyOutlined />,
                    onClick: () => handleDuplicate(record)
                  },
                  { type: 'divider' },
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
        );
      }
    }
  ];

  const visibleColumns = columns.filter(col => {
    if (col.key === 'actions') return true;
    const config = columnConfig.find(c => c.key === col.key);
    return config ? config.visible : true;
  });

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
      
      <div style={{ padding: '0 24px 24px 24px' }}>
        <Tabs
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key as 'active' | 'inactive')}
          items={[
            { key: 'active', label: `Activas` },
            { key: 'inactive', label: `Inactivas` },
          ]}
          style={{ marginBottom: 0, marginTop: -8 }}
        />
        <ModulePanel padding={0}>
          <Table 
            className="module-table"
            columns={visibleColumns}
            dataSource={filteredScopes}
            rowKey="id"
            pagination={false}
            locale={{
              emptyText: (
                <TableEmptyState 
                  title={activeTab === 'inactive' ? 'No hay reglas inactivas' : 'No hay reglas de acceso'}
                  description={activeTab === 'inactive' ? 'No se encontraron reglas de acceso inactivas.' : 'No se encontraron reglas de acceso activas.'}
                />
              )
            }}
          />
        </ModulePanel>
        
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 16 }}>
          <Button 
            disabled
            style={{ 
              border: '1px solid #d9d9d9', 
              borderRadius: 8, 
              width: 40, 
              height: 40, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: '#fafafa'
            }}
          >
            <span style={{ fontSize: 14, color: '#bfbfbf' }}>{'<'}</span>
          </Button>
          <Text style={{ fontSize: 14, color: '#262626' }}>
            1 - {filteredScopes.length} Reglas
          </Text>
          <Button 
            disabled
            style={{ 
              border: '1px solid #d9d9d9', 
              borderRadius: 8, 
              width: 40, 
              height: 40, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: '#fafafa'
            }}
          >
            <span style={{ fontSize: 14, color: '#bfbfbf' }}>{'>'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VisibilityScope;
