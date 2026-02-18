import React, { useState, useEffect } from 'react';
import { 
  Table, Input, Dropdown, message, Modal, Badge, Empty
} from 'antd';
import { SearchOutlined, PlusOutlined, MoreOutlined, EditOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useCustomModulesStore, CustomModuleData } from '../../lib/customModulesStore';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { CustomPagination } from '../../components/common/CustomPagination';

const CustomModulesList: React.FC = () => {
  const navigate = useNavigate();
  const { modules, isLoading, fetchModules, deleteModule } = useCustomModulesStore();

  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; module: CustomModuleData | null }>({ open: false, module: null });

  useEffect(() => {
    fetchModules();
  }, [fetchModules]);

  const handleDelete = async () => {
    if (!deleteModal.module) return;
    try {
      await deleteModule(deleteModal.module.id);
      message.success('Módulo eliminado correctamente');
    } catch {
      message.error('Error al eliminar el módulo');
    }
    setDeleteModal({ open: false, module: null });
  };

  const filteredModules = modules.filter(m =>
    m.moduleName.toLowerCase().includes(searchText.toLowerCase()) ||
    (m.recordName || '').toLowerCase().includes(searchText.toLowerCase())
  );

  const paginatedModules = filteredModules.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const getRowActions = (record: CustomModuleData) => ({
    items: [
      {
        key: 'edit',
        label: 'Editar',
        icon: <EditOutlined />,
        onClick: () => navigate(`/usuarios/modulos-personalizados/${record.id}/edit`)
      },
      { type: 'divider' as const },
      {
        key: 'delete',
        label: 'Eliminar',
        icon: <DeleteOutlined />,
        danger: true,
        onClick: () => setDeleteModal({ open: true, module: record })
      },
    ]
  });

  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'moduleName',
      key: 'name',
      width: '25%',
      sorter: (a: CustomModuleData, b: CustomModuleData) => a.moduleName.localeCompare(b.moduleName),
      render: (text: string, record: CustomModuleData) => (
        <a
          data-testid={`link-module-${record.id}`}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/usuarios/modulos-personalizados/${record.id}`);
          }}
          style={{ color: '#1867FF', fontWeight: 500 }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Plantillas',
      key: 'templates',
      width: 110,
      render: () => <span style={{ color: '#3F3F3F' }}>-</span>,
    },
    {
      title: 'Registros',
      key: 'records',
      width: 110,
      render: () => <span style={{ color: '#3F3F3F' }}>-</span>,
    },
    {
      title: 'Estado',
      dataIndex: 'active',
      key: 'status',
      width: 120,
      render: (active: boolean) => (
        <Badge
          data-testid="badge-status"
          status={active ? 'success' : 'default'}
          text={active ? 'Activo' : 'Inactivo'}
          style={{ color: active ? '#3F3F3F' : '#bfbfbf' }}
        />
      ),
    },
    {
      title: 'Creado por',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 150,
      render: (text: string) => (
        <span style={{ color: '#3F3F3F', fontSize: 13 }}>{text || '-'}</span>
      ),
    },
    {
      title: 'Fecha creación',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      sorter: (a: CustomModuleData, b: CustomModuleData) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      render: (date: string) => (
        <span style={{ color: '#8c8c8c', fontSize: 13 }}>
          {date ? new Date(date).toLocaleDateString() : '-'}
        </span>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: 48,
      fixed: 'right' as const,
      render: (_: any, record: CustomModuleData) => (
        <Dropdown menu={getRowActions(record)} trigger={['click']}>
          <div
            data-testid={`button-actions-${record.id}`}
            onClick={(e) => e.stopPropagation()}
            style={{ cursor: 'pointer', textAlign: 'center' }}
          >
            <MoreOutlined style={{ fontSize: 16 }} />
          </div>
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title="Módulos personalizados"
          searchBar={
            <Input
              data-testid="input-search-modules"
              placeholder="Buscar módulo"
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
              style={{ width: 250 }}
              onChange={e => setSearchText(e.target.value)}
            />
          }
          primaryAction={{
            label: 'Nuevo módulo',
            onClick: () => navigate('/usuarios/modulos-personalizados/new'),
            icon: <PlusOutlined />
          }}
        />
      </div>

      <div style={{ padding: '0 24px 24px 24px' }}>
        <ModulePanel padding={0}>
          <Table
            className="module-table"
            columns={columns}
            dataSource={paginatedModules}
            rowKey="id"
            loading={isLoading}
            pagination={false}
            locale={{ emptyText: <Empty description="Aún no hay módulos personalizados" data-testid="text-empty-modules" /> }}
            onRow={(record) => ({
              onClick: () => navigate(`/usuarios/modulos-personalizados/${record.id}`),
              style: { cursor: 'pointer' }
            })}
          />
        </ModulePanel>
        <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
          <CustomPagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredModules.length}
            onChange={(page) => setCurrentPage(page)}
            itemName="Módulos"
          />
        </div>
      </div>

      <Modal
        title={
          <span>
            <ExclamationCircleOutlined style={{ color: '#faad14', marginRight: 8 }} />
            Eliminar módulo
          </span>
        }
        open={deleteModal.open}
        onOk={handleDelete}
        onCancel={() => setDeleteModal({ open: false, module: null })}
        okText="Eliminar"
        okButtonProps={{ danger: true }}
        cancelText="Cancelar"
      >
        <p>
          ¿Estás seguro que deseas eliminar el módulo <strong>{deleteModal.module?.moduleName}</strong>?
          Esta acción no se puede deshacer.
        </p>
      </Modal>
    </div>
  );
};

export default CustomModulesList;
