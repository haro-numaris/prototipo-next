import React, { useState, useEffect } from 'react';
import { 
  Table, Input, Dropdown, message, Modal, Badge, Empty
} from 'antd';
import { SearchOutlined, PlusOutlined, MoreOutlined, EditOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useCustomModulesStore, CustomModuleData } from '../../lib/customModulesStore';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { CustomPagination } from '../../components/common/CustomPagination';

interface ModuleRow {
  id: string;
  moduleName: string;
  recordName: string | null;
  type: 'sistema' | 'personalizado';
  active: boolean;
  createdBy: string;
  createdAt: string;
  isSystem: boolean;
}

const SYSTEM_MODULES: ModuleRow[] = [
  { id: 'sys_units', moduleName: 'Unidades', recordName: 'Unidad', type: 'sistema', active: true, createdBy: 'Sistema', createdAt: '', isSystem: true },
  { id: 'sys_devices', moduleName: 'Dispositivos', recordName: 'Dispositivo', type: 'sistema', active: true, createdBy: 'Sistema', createdAt: '', isSystem: true },
  { id: 'sys_zones', moduleName: 'Zonas', recordName: 'Zona', type: 'sistema', active: true, createdBy: 'Sistema', createdAt: '', isSystem: true },
];

const CustomModulesList: React.FC = () => {
  const navigate = useNavigate();
  const { modules, isLoading, fetchModules, deleteModule } = useCustomModulesStore();

  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; module: ModuleRow | null }>({ open: false, module: null });
  const [stats, setStats] = useState<Record<string, { templates: number; records: number }>>({});

  useEffect(() => {
    fetchModules();
    fetch('/api/custom-modules/stats', { credentials: 'include' })
      .then(r => r.json())
      .then(data => setStats(data))
      .catch(() => {});
  }, [fetchModules]);

  const handleDelete = async () => {
    if (!deleteModal.module || deleteModal.module.isSystem) return;
    try {
      await deleteModule(deleteModal.module.id);
      message.success('Módulo eliminado correctamente');
    } catch {
      message.error('Error al eliminar el módulo');
    }
    setDeleteModal({ open: false, module: null });
  };

  const customRows: ModuleRow[] = modules.map(m => ({
    id: m.id,
    moduleName: m.moduleName,
    recordName: m.recordName ?? null,
    type: 'personalizado' as const,
    active: m.active,
    createdBy: m.createdBy || '',
    createdAt: m.createdAt,
    isSystem: false,
  }));

  const allRows: ModuleRow[] = [...SYSTEM_MODULES, ...customRows];

  const filteredModules = allRows.filter(m =>
    m.moduleName.toLowerCase().includes(searchText.toLowerCase()) ||
    (m.recordName || '').toLowerCase().includes(searchText.toLowerCase()) ||
    m.type.toLowerCase().includes(searchText.toLowerCase())
  );

  const paginatedModules = filteredModules.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const getRowActions = (record: ModuleRow) => ({
    items: record.isSystem ? [] : [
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
      sorter: (a: ModuleRow, b: ModuleRow) => a.moduleName.localeCompare(b.moduleName),
      render: (text: string, record: ModuleRow) => (
        <a
          data-testid={`link-module-${record.id}`}
          onClick={(e) => {
            e.stopPropagation();
            if (!record.isSystem) {
              navigate(`/usuarios/modulos-personalizados/${record.id}`);
            }
          }}
          style={{ color: record.isSystem ? '#344054' : '#1867FF', fontWeight: 500, cursor: record.isSystem ? 'default' : 'pointer' }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
      width: 140,
      filters: [
        { text: 'Sistema', value: 'sistema' },
        { text: 'Personalizado', value: 'personalizado' },
      ],
      onFilter: (value: any, record: ModuleRow) => record.type === value,
      render: (type: string) => (
        <span data-testid="tag-module-type" style={{ color: '#667085', fontSize: 13 }}>
          {type === 'sistema' ? 'Sistema' : 'Personalizado'}
        </span>
      ),
    },
    {
      title: 'Plantillas',
      key: 'templates',
      width: 110,
      render: (_: any, record: ModuleRow) => (
        <span style={{ color: '#3F3F3F' }}>{stats[record.id]?.templates ?? '-'}</span>
      ),
    },
    {
      title: 'Registros',
      key: 'records',
      width: 110,
      render: (_: any, record: ModuleRow) => (
        <span style={{ color: '#3F3F3F' }}>{stats[record.id]?.records ?? '-'}</span>
      ),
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
      title: '',
      key: 'actions',
      width: 48,
      fixed: 'right' as const,
      render: (_: any, record: ModuleRow) => (
        record.isSystem ? null : (
          <Dropdown menu={getRowActions(record)} trigger={['click']}>
            <div
              data-testid={`button-actions-${record.id}`}
              onClick={(e) => e.stopPropagation()}
              style={{ cursor: 'pointer', textAlign: 'center' }}
            >
              <MoreOutlined style={{ fontSize: 16 }} />
            </div>
          </Dropdown>
        )
      ),
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title="Módulos"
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
            locale={{ emptyText: <Empty description="Aún no hay módulos" data-testid="text-empty-modules" /> }}
            onRow={(record) => ({
              onClick: () => {
                if (!record.isSystem) {
                  navigate(`/usuarios/modulos-personalizados/${record.id}`);
                }
              },
              style: { cursor: record.isSystem ? 'default' : 'pointer' }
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
