import React, { useState, useEffect } from 'react';
import { 
  Table, Input, Dropdown, message, Modal, Badge, Empty, Segmented, Checkbox
} from 'antd';
import { SearchOutlined, PlusOutlined, MoreOutlined, EditOutlined, DeleteOutlined, ExclamationCircleOutlined, InboxOutlined, UndoOutlined } from '@ant-design/icons';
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
  status: 'ACTIVE' | 'ARCHIVED';
  createdBy: string;
  createdAt: string;
  isSystem: boolean;
}

const SYSTEM_MODULES: ModuleRow[] = [
  { id: 'sys_units', moduleName: 'Unidades', recordName: 'Unidad', type: 'sistema', active: true, status: 'ACTIVE', createdBy: 'Sistema', createdAt: '', isSystem: true },
  { id: 'sys_devices', moduleName: 'Dispositivos', recordName: 'Dispositivo', type: 'sistema', active: true, status: 'ACTIVE', createdBy: 'Sistema', createdAt: '', isSystem: true },
  { id: 'sys_zones', moduleName: 'Zonas', recordName: 'Zona', type: 'sistema', active: true, status: 'ACTIVE', createdBy: 'Sistema', createdAt: '', isSystem: true },
];

type FilterTab = 'active' | 'archived';

const CustomModulesList: React.FC = () => {
  const navigate = useNavigate();
  const { modules, isLoading, fetchModules, archiveModule, restoreModule, permanentDeleteModule } = useCustomModulesStore();

  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [filterTab, setFilterTab] = useState<FilterTab>('active');
  const [stats, setStats] = useState<Record<string, { templates: number; records: number }>>({});

  const [archiveModal, setArchiveModal] = useState<{ open: boolean; module: ModuleRow | null }>({ open: false, module: null });
  const [restoreModal, setRestoreModal] = useState<{ open: boolean; module: ModuleRow | null }>({ open: false, module: null });
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; module: ModuleRow | null }>({ open: false, module: null });
  const [deleteConfirmName, setDeleteConfirmName] = useState('');
  const [deleteConfirmCheck, setDeleteConfirmCheck] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchModules();
    fetch('/api/custom-modules/stats', { credentials: 'include' })
      .then(r => r.json())
      .then(data => setStats(data))
      .catch(() => {});
  }, [fetchModules]);

  const handleArchive = async () => {
    if (!archiveModal.module) return;
    setActionLoading(true);
    try {
      await archiveModule(archiveModal.module.id);
      message.success('Módulo archivado correctamente');
    } catch {
      message.error('Error al archivar el módulo');
    }
    setActionLoading(false);
    setArchiveModal({ open: false, module: null });
  };

  const handleRestore = async () => {
    if (!restoreModal.module) return;
    setActionLoading(true);
    try {
      await restoreModule(restoreModal.module.id);
      message.success('Módulo restaurado correctamente');
    } catch {
      message.error('Error al restaurar el módulo');
    }
    setActionLoading(false);
    setRestoreModal({ open: false, module: null });
  };

  const handlePermanentDelete = async () => {
    if (!deleteModal.module) return;
    setActionLoading(true);
    try {
      await permanentDeleteModule(deleteModal.module.id);
      message.success('Módulo eliminado permanentemente');
    } catch {
      message.error('Error al eliminar el módulo');
    }
    setActionLoading(false);
    setDeleteModal({ open: false, module: null });
    setDeleteConfirmName('');
    setDeleteConfirmCheck(false);
  };

  const customRows: ModuleRow[] = modules.map(m => ({
    id: m.id,
    moduleName: m.moduleName,
    recordName: m.recordName ?? null,
    type: 'personalizado' as const,
    active: m.active,
    status: (m.status || 'ACTIVE') as 'ACTIVE' | 'ARCHIVED',
    createdBy: m.createdBy || '',
    createdAt: m.createdAt,
    isSystem: false,
  }));

  const activeCustom = customRows.filter(m => m.status === 'ACTIVE');
  const archivedCustom = customRows.filter(m => m.status === 'ARCHIVED');

  const allRows: ModuleRow[] = filterTab === 'active'
    ? [...SYSTEM_MODULES, ...activeCustom]
    : archivedCustom;

  const filteredModules = allRows.filter(m =>
    m.moduleName.toLowerCase().includes(searchText.toLowerCase()) ||
    (m.recordName || '').toLowerCase().includes(searchText.toLowerCase()) ||
    m.type.toLowerCase().includes(searchText.toLowerCase())
  );

  const paginatedModules = filteredModules.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const getRowActions = (record: ModuleRow) => {
    if (record.isSystem) return { items: [] };

    if (record.status === 'ARCHIVED') {
      return {
        items: [
          {
            key: 'restore',
            label: 'Restaurar',
            icon: <UndoOutlined />,
            onClick: () => setRestoreModal({ open: true, module: record })
          },
          { type: 'divider' as const },
          {
            key: 'delete',
            label: 'Eliminar permanentemente',
            icon: <DeleteOutlined />,
            danger: true,
            onClick: () => {
              setDeleteConfirmName('');
              setDeleteConfirmCheck(false);
              setDeleteModal({ open: true, module: record });
            }
          },
        ]
      };
    }

    return {
      items: [
        {
          key: 'edit',
          label: 'Editar',
          icon: <EditOutlined />,
          onClick: () => navigate(`/usuarios/modulos-personalizados/${record.id}/edit`)
        },
        { type: 'divider' as const },
        {
          key: 'archive',
          label: 'Archivar',
          icon: <InboxOutlined />,
          onClick: () => setArchiveModal({ open: true, module: record })
        },
      ]
    };
  };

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
            if (!record.isSystem && record.status !== 'ARCHIVED') {
              navigate(`/usuarios/modulos-personalizados/${record.id}`);
            }
          }}
          style={{
            color: record.isSystem ? '#344054' : record.status === 'ARCHIVED' ? '#8c8c8c' : '#1867FF',
            fontWeight: 500,
            cursor: record.isSystem || record.status === 'ARCHIVED' ? 'default' : 'pointer'
          }}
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
      filters: filterTab === 'active' ? [
        { text: 'Sistema', value: 'sistema' },
        { text: 'Personalizado', value: 'personalizado' },
      ] : undefined,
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
      key: 'status',
      width: 120,
      render: (_: any, record: ModuleRow) => (
        <Badge
          data-testid="badge-status"
          status={record.status === 'ARCHIVED' ? 'warning' : 'success'}
          text={record.status === 'ARCHIVED' ? 'Archivado' : 'Activo'}
          style={{ color: record.status === 'ARCHIVED' ? '#d48806' : '#3F3F3F' }}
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

  const deleteModuleStats = deleteModal.module ? stats[deleteModal.module.id] : null;
  const deleteNameMatches = deleteConfirmName === deleteModal.module?.moduleName;
  const canDelete = deleteNameMatches && deleteConfirmCheck;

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
              onChange={e => { setSearchText(e.target.value); setCurrentPage(1); }}
            />
          }
          primaryAction={filterTab === 'active' ? {
            label: 'Nuevo módulo',
            onClick: () => navigate('/usuarios/modulos-personalizados/new'),
            icon: <PlusOutlined />
          } : undefined}
        />

        <div style={{ marginTop: 16 }}>
          <Segmented
            data-testid="filter-module-status"
            value={filterTab}
            onChange={(val) => { setFilterTab(val as FilterTab); setCurrentPage(1); }}
            options={[
              { label: `Activos (${SYSTEM_MODULES.length + activeCustom.length})`, value: 'active' },
              { label: `Archivados (${archivedCustom.length})`, value: 'archived' },
            ]}
          />
        </div>
      </div>

      <div style={{ padding: '16px 24px 24px 24px' }}>
        <ModulePanel padding={0}>
          <Table
            className="module-table"
            columns={columns}
            dataSource={paginatedModules}
            rowKey="id"
            loading={isLoading}
            pagination={false}
            locale={{
              emptyText: (
                <Empty
                  description={filterTab === 'archived' ? 'No hay módulos archivados' : 'Aún no hay módulos'}
                  data-testid="text-empty-modules"
                />
              )
            }}
            onRow={(record) => ({
              onClick: () => {
                if (!record.isSystem && record.status !== 'ARCHIVED') {
                  navigate(`/usuarios/modulos-personalizados/${record.id}`);
                }
              },
              style: { cursor: record.isSystem || record.status === 'ARCHIVED' ? 'default' : 'pointer' }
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
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <InboxOutlined style={{ color: '#faad14' }} />
            Archivar módulo
          </span>
        }
        open={archiveModal.open}
        onOk={handleArchive}
        onCancel={() => setArchiveModal({ open: false, module: null })}
        okText="Archivar"
        okButtonProps={{ loading: actionLoading }}
        cancelText="Cancelar"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ margin: 0 }}>
            El módulo <strong>{archiveModal.module?.moduleName}</strong> dejará de estar disponible en la plataforma.
          </p>
          <ul style={{ margin: 0, paddingLeft: 20, color: '#667085' }}>
            <li>Los registros y plantillas se conservarán.</li>
            <li>El módulo no aparecerá en la navegación.</li>
            <li>Las listas relacionadas dejarán de mostrar registros mientras esté archivado.</li>
          </ul>
          <p style={{ margin: 0, color: '#667085', fontSize: 13 }}>
            Podrás restaurar el módulo en cualquier momento desde la pestaña "Archivados".
          </p>
        </div>
      </Modal>

      <Modal
        title={
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <UndoOutlined style={{ color: '#1867FF' }} />
            Restaurar módulo
          </span>
        }
        open={restoreModal.open}
        onOk={handleRestore}
        onCancel={() => setRestoreModal({ open: false, module: null })}
        okText="Restaurar"
        okButtonProps={{ loading: actionLoading }}
        cancelText="Cancelar"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ margin: 0 }}>
            El módulo <strong>{restoreModal.module?.moduleName}</strong> volverá a estar disponible en la plataforma.
          </p>
          <ul style={{ margin: 0, paddingLeft: 20, color: '#667085' }}>
            <li>Los registros y plantillas serán accesibles nuevamente.</li>
            <li>Las listas relacionadas se reactivarán.</li>
            <li>Los permisos y reglas de acceso se mantendrán.</li>
          </ul>
        </div>
      </Modal>

      <Modal
        title={
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />
            Eliminar permanentemente
          </span>
        }
        open={deleteModal.open}
        onOk={handlePermanentDelete}
        onCancel={() => {
          setDeleteModal({ open: false, module: null });
          setDeleteConfirmName('');
          setDeleteConfirmCheck(false);
        }}
        okText="Eliminar permanentemente"
        okButtonProps={{ danger: true, disabled: !canDelete, loading: actionLoading }}
        cancelText="Cancelar"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {deleteModuleStats && (
            <div style={{ background: '#fff1f0', border: '1px solid #ffa39e', borderRadius: 8, padding: '12px 16px' }}>
              <p style={{ margin: '0 0 8px 0', fontWeight: 500, color: '#cf1322' }}>Se eliminarán:</p>
              <ul style={{ margin: 0, paddingLeft: 20, color: '#cf1322' }}>
                <li>{deleteModuleStats.templates} plantilla(s)</li>
                <li>{deleteModuleStats.records} registro(s)</li>
                <li>Etiquetas, permisos y reglas de acceso asociadas</li>
              </ul>
            </div>
          )}

          <p style={{ margin: 0, color: '#434343' }}>
            Esta acción eliminará el módulo <strong>{deleteModal.module?.moduleName}</strong> y todos sus registros de forma permanente. No se puede deshacer.
          </p>

          <div>
            <p style={{ margin: '0 0 8px 0', fontSize: 13, color: '#667085' }}>
              Escribe <strong>{deleteModal.module?.moduleName}</strong> para confirmar:
            </p>
            <Input
              data-testid="input-delete-confirm-name"
              value={deleteConfirmName}
              onChange={e => setDeleteConfirmName(e.target.value)}
              placeholder={deleteModal.module?.moduleName || ''}
              status={deleteConfirmName && !deleteNameMatches ? 'error' : undefined}
            />
          </div>

          <Checkbox
            data-testid="checkbox-delete-confirm"
            checked={deleteConfirmCheck}
            onChange={e => setDeleteConfirmCheck(e.target.checked)}
          >
            <span style={{ color: '#434343', fontSize: 13 }}>Entiendo que esta acción es irreversible</span>
          </Checkbox>
        </div>
      </Modal>
    </div>
  );
};

export default CustomModulesList;
