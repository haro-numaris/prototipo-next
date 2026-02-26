import React, { useState, useEffect, useCallback } from 'react';
import { 
  Table, Input, Dropdown, message, Modal, Badge, Empty, Checkbox, Tag
} from 'antd';
import { SearchOutlined, PlusOutlined, MoreOutlined, EditOutlined, DeleteOutlined, ExclamationCircleOutlined, StopOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useCustomModulesStore, CustomModuleData } from '../../lib/customModulesStore';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { CustomPagination } from '../../components/common/CustomPagination';
import { ColumnCustomizer, ColumnConfig } from '../../components/common/ColumnCustomizer';
import { TableConfigIcon } from '../../components/common/CustomIcons';

const MAX_CUSTOM_MODULES_BASIC = 10;
const MAX_ACTIVE_TEMPLATES_PER_MODULE = 10;

interface ModuleRow {
  id: string;
  moduleName: string;
  recordName: string | null;
  type: 'sistema' | 'personalizado';
  active: boolean;
  status: 'ACTIVE' | 'INACTIVE';
  createdBy: string;
  createdAt: string;
  isSystem: boolean;
}

const SYSTEM_MODULES: ModuleRow[] = [
  { id: 'sys_units', moduleName: 'Unidades', recordName: 'Unidad', type: 'sistema', active: true, status: 'ACTIVE', createdBy: 'Sistema', createdAt: '', isSystem: true },
  { id: 'sys_devices', moduleName: 'Dispositivos', recordName: 'Dispositivo', type: 'sistema', active: true, status: 'ACTIVE', createdBy: 'Sistema', createdAt: '', isSystem: true },
  { id: 'sys_zones', moduleName: 'Zonas', recordName: 'Zona', type: 'sistema', active: true, status: 'ACTIVE', createdBy: 'Sistema', createdAt: '', isSystem: true },
];

const CustomModulesList: React.FC = () => {
  const navigate = useNavigate();
  const { modules, isLoading, fetchModules, deactivateModule, activateModule, permanentDeleteModule } = useCustomModulesStore();

  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [stats, setStats] = useState<Record<string, { templates: number; activeTemplates: number; records: number }>>({});

  const [deactivateModal, setDeactivateModal] = useState<{ open: boolean; module: ModuleRow | null }>({ open: false, module: null });
  const [activateModal, setActivateModal] = useState<{ open: boolean; module: ModuleRow | null }>({ open: false, module: null });
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; module: ModuleRow | null }>({ open: false, module: null });
  const [deleteConfirmName, setDeleteConfirmName] = useState('');
  const [deleteConfirmCheck, setDeleteConfirmCheck] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [columnCustomizerOpen, setColumnCustomizerOpen] = useState(false);
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>([
    { key: 'moduleName', title: 'Módulo', visible: true, pinned: true },
    { key: 'type', title: 'Tipo', visible: true, pinned: false },
    { key: 'templates', title: 'Plantillas', visible: true, pinned: false },
    { key: 'records', title: 'Registros', visible: true, pinned: false },
    { key: 'status', title: 'Estado', visible: true, pinned: false },
    { key: 'createdBy', title: 'Creado por', visible: true, pinned: false },
  ]);

  useEffect(() => {
    fetchModules();
    fetch('/api/custom-modules/stats', { credentials: 'include' })
      .then(r => r.json())
      .then(data => setStats(data))
      .catch(() => {});
  }, [fetchModules]);

  const handleDeactivate = async () => {
    if (!deactivateModal.module) return;
    setActionLoading(true);
    try {
      await deactivateModule(deactivateModal.module.id);
      message.success('Módulo desactivado correctamente');
    } catch {
      message.error('Error al desactivar el módulo');
    }
    setActionLoading(false);
    setDeactivateModal({ open: false, module: null });
  };

  const handleActivate = async () => {
    if (!activateModal.module) return;
    setActionLoading(true);
    try {
      await activateModule(activateModal.module.id);
      message.success('Módulo activado correctamente');
    } catch {
      message.error('Error al activar el módulo');
    }
    setActionLoading(false);
    setActivateModal({ open: false, module: null });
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
    status: (m.status || 'ACTIVE') as 'ACTIVE' | 'INACTIVE',
    createdBy: m.createdBy || '',
    createdAt: m.createdAt,
    isSystem: false,
  }));

  const totalCustomModules = customRows.length;
  const isAtModuleLimit = totalCustomModules >= MAX_CUSTOM_MODULES_BASIC;

  const handleNewModule = useCallback(() => {
    if (isAtModuleLimit) {
      console.warn('[onCreateModuleBlockedByLimit]', {
        currentCount: totalCustomModules,
        limit: MAX_CUSTOM_MODULES_BASIC,
        timestamp: new Date().toISOString(),
      });
      setLimitModalOpen(true);
      return;
    }
    navigate('/usuarios/modulos-personalizados/new');
  }, [isAtModuleLimit, totalCustomModules, navigate]);

  const activeCustom = customRows.filter(m => m.status === 'ACTIVE');
  const inactiveCustom = customRows.filter(m => m.status === 'INACTIVE');

  const allRows: ModuleRow[] = [...SYSTEM_MODULES, ...activeCustom, ...inactiveCustom];

  const filteredModules = allRows.filter(m =>
    m.moduleName.toLowerCase().includes(searchText.toLowerCase()) ||
    (m.recordName || '').toLowerCase().includes(searchText.toLowerCase()) ||
    m.type.toLowerCase().includes(searchText.toLowerCase())
  );

  const paginatedModules = filteredModules.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const getRowActions = (record: ModuleRow) => {
    if (record.isSystem) return { items: [] };

    if (record.status === 'INACTIVE') {
      return {
        items: [
          {
            key: 'activate',
            label: 'Activar',
            icon: <CheckCircleOutlined />,
            onClick: () => setActivateModal({ open: true, module: record })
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
          key: 'deactivate',
          label: 'Desactivar',
          icon: <StopOutlined />,
          onClick: () => setDeactivateModal({ open: true, module: record })
        },
      ]
    };
  };

  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'moduleName',
      key: 'name',
      sorter: (a: ModuleRow, b: ModuleRow) => a.moduleName.localeCompare(b.moduleName),
      render: (text: string, record: ModuleRow) => (
        <a
          data-testid={`link-module-${record.id}`}
          onClick={(e) => {
            e.stopPropagation();
            if (record.status === 'INACTIVE') return;
            if (record.isSystem) {
              navigate(`/usuarios/modulos-personalizados/sistema/${record.id}`);
            } else {
              navigate(`/usuarios/modulos-personalizados/${record.id}`);
            }
          }}
          style={{
            color: record.status === 'INACTIVE' ? '#8c8c8c' : '#1867FF',
            fontWeight: 500,
            cursor: record.status === 'INACTIVE' ? 'default' : 'pointer'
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
      width: '15%',
      filters: [
        { text: 'Sistema', value: 'sistema' },
        { text: 'Personalizado', value: 'personalizado' },
      ],
      onFilter: (value: any, record: ModuleRow) => record.type === value,
      render: (type: string) => (
        <Tag data-testid="tag-module-type" style={{ borderRadius: 4, fontSize: 12, margin: 0 }}>
          {type === 'sistema' ? 'Sistema' : 'Personalizado'}
        </Tag>
      ),
    },
    {
      title: 'Plantillas',
      key: 'templates',
      width: '10%',
      render: (_: any, record: ModuleRow) => {
        const s = stats[record.id];
        if (!s) return <span style={{ color: '#3F3F3F' }}>-</span>;
        return (
          <span style={{ color: '#3F3F3F' }}>
            {s.activeTemplates}/{MAX_ACTIVE_TEMPLATES_PER_MODULE}
          </span>
        );
      },
    },
    {
      title: 'Registros',
      key: 'records',
      width: '10%',
      render: (_: any, record: ModuleRow) => (
        <span style={{ color: '#3F3F3F' }}>{stats[record.id]?.records ?? '-'}</span>
      ),
    },
    {
      title: 'Estado',
      key: 'status',
      width: '10%',
      render: (_: any, record: ModuleRow) => (
        <Badge
          data-testid="badge-status"
          status={record.status === 'INACTIVE' ? 'default' : 'success'}
          text={record.status === 'INACTIVE' ? 'Inactivo' : 'Activo'}
          style={{ color: record.status === 'INACTIVE' ? '#8c8c8c' : '#3F3F3F' }}
        />
      ),
    },
    {
      title: 'Creado por',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: '12%',
      render: (text: string) => (
        <span style={{ color: '#3F3F3F', fontSize: 13 }}>{text || '-'}</span>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: '3%',
      align: 'right' as const,
      render: () => null,
    },
  ];

  const visibleColumns = columns
    .filter(col => {
      if (col.key === 'actions') return true;
      const config = columnConfig.find(c => c.key === col.key);
      return config ? config.visible : true;
    });

  const actionsWithConfig = visibleColumns.map(col => {
    if (col.key === 'actions') {
      return {
        ...col,
        title: (
          <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
            <ColumnCustomizer
              open={columnCustomizerOpen}
              onClose={() => setColumnCustomizerOpen(false)}
              columns={columnConfig}
              onApply={setColumnConfig}
            >
              <div
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  setColumnCustomizerOpen(true);
                }}
                style={{ cursor: 'pointer' }}
                data-testid="button-column-customizer"
              >
                <TableConfigIcon style={{ fontSize: 16, color: '#bfbfbf' }} />
              </div>
            </ColumnCustomizer>
          </div>
        ),
      };
    }
    return col;
  });

  const tableColumns = actionsWithConfig;

  const deleteModuleStats = deleteModal.module ? stats[deleteModal.module.id] : null;
  const deleteNameMatches = deleteConfirmName === deleteModal.module?.moduleName;
  const hasBlockingDeps = deleteModuleStats ? (deleteModuleStats.records > 0 || deleteModuleStats.templates > 0) : false;
  const canDelete = deleteNameMatches && deleteConfirmCheck && !hasBlockingDeps;

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title={
            <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              Módulos
              <span
                data-testid="text-module-count"
                style={{
                  fontSize: 13,
                  fontWeight: 400,
                  color: isAtModuleLimit ? '#cf1322' : '#667085',
                }}
              >
                Módulos personalizados: {totalCustomModules}/{MAX_CUSTOM_MODULES_BASIC}
              </span>
            </span>
          }
          searchBar={
            <Input
              data-testid="input-search-modules"
              placeholder="Buscar módulo"
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
              style={{ width: 250 }}
              onChange={e => { setSearchText(e.target.value); setCurrentPage(1); }}
            />
          }
          primaryAction={{
            label: 'Nuevo módulo',
            onClick: handleNewModule,
            disabled: isAtModuleLimit,
            tooltip: isAtModuleLimit ? `Límite alcanzado (${MAX_CUSTOM_MODULES_BASIC} módulos personalizados).` : undefined,
          }}
        />
      </div>

      <div style={{ padding: '0 24px 24px 24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          <Table
            className="module-table"
            columns={tableColumns as any}
            dataSource={paginatedModules}
            rowKey="id"
            loading={isLoading}
            pagination={false}
            locale={{
              emptyText: (
                <Empty
                  description="Aún no hay módulos"
                  data-testid="text-empty-modules"
                />
              )
            }}
            onRow={(record) => ({
              onClick: () => {
                if (record.status === 'INACTIVE') return;
                if (record.isSystem) {
                  navigate(`/usuarios/modulos-personalizados/sistema/${record.id}`);
                } else {
                  navigate(`/usuarios/modulos-personalizados/${record.id}`);
                }
              },
              style: { cursor: record.status === 'INACTIVE' ? 'default' : 'pointer' }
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
            <StopOutlined style={{ color: '#faad14' }} />
            Desactivar módulo
          </span>
        }
        open={deactivateModal.open}
        onOk={handleDeactivate}
        onCancel={() => setDeactivateModal({ open: false, module: null })}
        okText="Desactivar"
        okButtonProps={{ loading: actionLoading }}
        cancelText="Cancelar"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ margin: 0 }}>
            El módulo <strong>{deactivateModal.module?.moduleName}</strong> dejará de estar disponible en la plataforma.
          </p>
          <ul style={{ margin: 0, paddingLeft: 20, color: '#667085' }}>
            <li>Los registros y plantillas se conservarán.</li>
            <li>El módulo no aparecerá en la navegación.</li>
            <li>Las listas relacionadas dejarán de mostrar registros mientras esté inactivo.</li>
          </ul>
          <p style={{ margin: 0, color: '#667085', fontSize: 13 }}>
            Podrás reactivar el módulo en cualquier momento desde la pestaña "Inactivos".
          </p>
        </div>
      </Modal>

      <Modal
        title={
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircleOutlined style={{ color: '#52c41a' }} />
            Activar módulo
          </span>
        }
        open={activateModal.open}
        onOk={handleActivate}
        onCancel={() => setActivateModal({ open: false, module: null })}
        okText="Activar"
        okButtonProps={{ loading: actionLoading }}
        cancelText="Cancelar"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ margin: 0 }}>
            El módulo <strong>{activateModal.module?.moduleName}</strong> volverá a estar disponible en la plataforma.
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
          {hasBlockingDeps && deleteModuleStats && (
            <div style={{ background: '#fffbe6', border: '1px solid #ffe58f', borderRadius: 8, padding: '12px 16px' }}>
              <p style={{ margin: '0 0 8px 0', fontWeight: 500, color: '#d48806' }}>No se puede eliminar este módulo:</p>
              <ul style={{ margin: 0, paddingLeft: 20, color: '#d48806' }}>
                {deleteModuleStats.records > 0 && <li>{deleteModuleStats.records} registro(s) existentes</li>}
                {deleteModuleStats.templates > 0 && <li>{deleteModuleStats.templates} plantilla(s) asociada(s)</li>}
              </ul>
              <p style={{ margin: '8px 0 0 0', fontSize: 13, color: '#8c6e00' }}>
                Elimina todos los registros y plantillas antes de poder eliminar el módulo.
              </p>
            </div>
          )}
          {!hasBlockingDeps && deleteModuleStats && (
            <div style={{ background: '#fff1f0', border: '1px solid #ffa39e', borderRadius: 8, padding: '12px 16px' }}>
              <p style={{ margin: '0 0 8px 0', fontWeight: 500, color: '#cf1322' }}>Se eliminarán:</p>
              <ul style={{ margin: 0, paddingLeft: 20, color: '#cf1322' }}>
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
              disabled={hasBlockingDeps}
            />
          </div>

          <Checkbox
            data-testid="checkbox-delete-confirm"
            checked={deleteConfirmCheck}
            onChange={e => setDeleteConfirmCheck(e.target.checked)}
            disabled={hasBlockingDeps}
          >
            <span style={{ color: '#434343', fontSize: 13 }}>Entiendo que esta acción es irreversible</span>
          </Checkbox>
        </div>
      </Modal>

      <Modal
        title={
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ExclamationCircleOutlined style={{ color: '#faad14' }} />
            Límite alcanzado
          </span>
        }
        open={limitModalOpen}
        onCancel={() => setLimitModalOpen(false)}
        footer={[
          <button
            key="cancel"
            data-testid="button-limit-modal-cancel"
            onClick={() => setLimitModalOpen(false)}
            style={{
              padding: '6px 16px',
              borderRadius: 6,
              border: '1px solid #d9d9d9',
              background: '#fff',
              cursor: 'pointer',
              marginRight: 8,
              fontSize: 14,
            }}
          >
            Cancelar
          </button>,
          <button
            key="manage"
            data-testid="button-limit-modal-manage"
            onClick={() => setLimitModalOpen(false)}
            style={{
              padding: '6px 16px',
              borderRadius: 6,
              border: 'none',
              background: '#2f54eb',
              color: '#fff',
              cursor: 'pointer',
              fontWeight: 500,
              fontSize: 14,
            }}
          >
            Administrar módulos
          </button>,
        ]}
      >
        <p style={{ margin: 0, fontSize: 14, color: '#434343' }}>
          Tu cuenta permite hasta {MAX_CUSTOM_MODULES_BASIC} módulos personalizados. Actualmente tienes {totalCustomModules}.
        </p>
      </Modal>
    </div>
  );
};

export default CustomModulesList;
