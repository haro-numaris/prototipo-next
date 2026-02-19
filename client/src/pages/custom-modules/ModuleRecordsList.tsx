import React, { useState, useEffect, useMemo } from 'react';
import { Tag, Dropdown, Modal, message, Typography, Spin } from 'antd';
import { PlusOutlined, MoreOutlined, EyeOutlined, EditOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useCustomModulesStore, ModuleRecordData } from '../../lib/customModulesStore';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';

const { Text } = Typography;

const formatDate = (dateString: string | null): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  const day = date.getDate();
  const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${day} ${month} ${year}, ${hours}:${minutes}`;
};

interface DisplayRecord {
  id: string;
  shortId: string;
  templateName: string;
  tags: string[];
  createdBy: string;
  createdAt: string;
  [key: string]: any;
}

const ModuleRecordsList: React.FC = () => {
  const navigate = useNavigate();
  const { moduleId } = useParams<{ moduleId: string }>();
  const {
    modules, fetchModules,
    records, fetchRecords,
    templates, fetchTemplates,
    tags, fetchTags,
    deleteRecord,
  } = useCustomModulesStore();

  const [currentPage, setCurrentPage] = useState(1);
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; record: ModuleRecordData | null }>({ open: false, record: null });
  const [loading, setLoading] = useState(true);
  const pageSize = 100;

  const module = modules.find(m => m.id === moduleId);
  const moduleRecords = moduleId ? (records[moduleId] || []) : [];
  const moduleTemplates = moduleId ? (templates[moduleId] || []) : [];
  const moduleTags = moduleId ? (tags[moduleId] || []) : [];

  useEffect(() => {
    if (!modules.length) fetchModules();
    if (moduleId) {
      setLoading(true);
      Promise.all([
        fetchRecords(moduleId),
        fetchTemplates(moduleId),
        fetchTags(moduleId),
      ]).finally(() => setLoading(false));
    }
  }, [moduleId]);

  const templateFields = useMemo(() => {
    if (moduleTemplates.length === 0) return [];
    const tmpl = moduleTemplates.find(t => t.isActive) || moduleTemplates[0];
    if (tmpl?.sections && tmpl.sections.length > 0) {
      return tmpl.sections.flatMap(s => s.fields.filter(f => !f.locked));
    }
    return (tmpl?.fields || []).filter(f => !f.locked);
  }, [moduleTemplates]);

  const getTemplateName = (templateId: string) => {
    const tpl = moduleTemplates.find(t => t.id === templateId);
    return tpl ? tpl.name : templateId.substring(0, 8);
  };

  const getTagData = (tagId: string) => {
    return moduleTags.find(t => t.id === tagId);
  };

  const handleDelete = async () => {
    if (!deleteModal.record || !moduleId) return;
    try {
      await deleteRecord(deleteModal.record.id, moduleId);
      message.success('Registro eliminado correctamente');
    } catch {
      message.error('Error al eliminar el registro');
    }
    setDeleteModal({ open: false, record: null });
  };

  const displayData: DisplayRecord[] = moduleRecords.map(record => {
    const base: DisplayRecord = {
      id: record.id,
      shortId: record.id.substring(0, 8),
      templateName: getTemplateName(record.templateId),
      tags: record.tags || [],
      createdBy: record.createdBy || '-',
      createdAt: formatDate(record.createdAt),
    };
    templateFields.forEach(field => {
      const val = record.values?.[field.key];
      if (val === null || val === undefined || val === '') {
        base[`field_${field.key}`] = '-';
      } else if (typeof val === 'boolean') {
        base[`field_${field.key}`] = val ? 'Sí' : 'No';
      } else if (Array.isArray(val)) {
        base[`field_${field.key}`] = val.join(', ');
      } else {
        base[`field_${field.key}`] = String(val);
      }
    });
    return base;
  });

  const dynamicFieldColumns: DefaultTableColumn<DisplayRecord>[] = templateFields.slice(0, 4).map(field => ({
    key: `field_${field.key}`,
    title: field.label,
    dataIndex: `field_${field.key}`,
    width: 180,
    sortable: true,
  }));

  const firstFieldKey = templateFields.length > 0 ? `field_${templateFields[0].key}` : null;

  const columns: DefaultTableColumn<DisplayRecord>[] = [
    ...(firstFieldKey ? [{
      key: firstFieldKey,
      title: templateFields[0].label,
      dataIndex: firstFieldKey,
      width: 200,
      fixed: 'left' as const,
      sortable: true,
      render: (value: any, record: DisplayRecord) => (
        <a
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/modulos/${moduleId}/registros/${record.id}`);
          }}
          style={{
            color: '#1867FF',
            fontWeight: 500,
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={String(value)}
          data-testid={`link-record-${record.id}`}
        >
          {value}
        </a>
      ),
    }] : [{
      key: 'shortId',
      title: 'ID',
      dataIndex: 'shortId',
      width: 120,
      fixed: 'left' as const,
      render: (id: string, record: DisplayRecord) => (
        <a
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/modulos/${moduleId}/registros/${record.id}`);
          }}
          style={{
            color: '#1867FF',
            fontWeight: 500,
            fontFamily: 'monospace',
          }}
          data-testid={`link-record-${record.id}`}
        >
          {id}
        </a>
      ),
    }]),
    ...dynamicFieldColumns.slice(firstFieldKey ? 1 : 0),
    {
      key: 'tags',
      title: 'Etiquetas',
      dataIndex: 'tags',
      width: 220,
      render: (recordTags: string[]) => (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {(recordTags || []).map(tagId => {
            const tagData = getTagData(tagId);
            return tagData ? (
              <Tag key={tagId} color={tagData.color || '#1890ff'} style={{ borderRadius: 4 }}>
                {tagData.name}
              </Tag>
            ) : null;
          })}
          {(!recordTags || recordTags.length === 0) && <span style={{ color: '#98A2B3' }}>-</span>}
        </div>
      ),
    },
    {
      key: 'createdBy',
      title: 'Creado por',
      dataIndex: 'createdBy',
      width: 200,
    },
    {
      key: 'createdAt',
      title: 'Fecha de creación',
      dataIndex: 'createdAt',
      width: 180,
      sortable: true,
    },
    {
      key: 'actions',
      title: '',
      dataIndex: 'id',
      width: 48,
      render: (_: any, record: DisplayRecord) => (
        <Dropdown
          menu={{
            items: [
              {
                key: 'view',
                label: 'Ver detalle',
                icon: <EyeOutlined />,
                onClick: () => navigate(`/modulos/${moduleId}/registros/${record.id}`),
              },
              {
                key: 'edit',
                label: 'Editar',
                icon: <EditOutlined />,
                onClick: () => navigate(`/modulos/${moduleId}/registros/${record.id}/editar`),
              },
              { type: 'divider' as const },
              {
                key: 'delete',
                label: 'Eliminar',
                icon: <DeleteOutlined />,
                danger: true,
                onClick: () => {
                  const original = moduleRecords.find(r => r.id === record.id);
                  if (original) setDeleteModal({ open: true, record: original });
                },
              },
            ],
          }}
          trigger={['click']}
        >
          <MoreOutlined
            style={{ cursor: 'pointer', fontSize: 16 }}
            onClick={(e) => e.stopPropagation()}
            data-testid={`button-actions-${record.id}`}
          />
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title={module?.moduleName || 'Registros'}
          primaryAction={{
            label: `Crear ${module?.recordName || 'registro'}`,
            onClick: () => navigate(`/modulos/${moduleId}/registros/nuevo`),
            icon: <PlusOutlined />,
          }}
        />
      </div>

      <div style={{ padding: '0 24px 24px 24px', display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 48 }}>
              <Spin size="large" />
            </div>
          ) : (
            <DefaultTable
              columns={columns}
              data={displayData.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
              rowKey="id"
              onRowClick={(record) => navigate(`/modulos/${moduleId}/registros/${record.id}`)}
              emptyTitle="Aún no hay registros"
              emptyDescription={`Crea el primer ${module?.recordName?.toLowerCase() || 'registro'} en este módulo.`}
              showColumnCustomizer={true}
            />
          )}
        </ModulePanel>

        <TablePagination
          current={currentPage}
          pageSize={pageSize}
          total={displayData.length}
          onChange={(page: number) => setCurrentPage(page)}
          itemName={module?.moduleName || 'Registros'}
        />
      </div>

      <Modal
        title={
          <span>
            <ExclamationCircleOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />
            Eliminar registro
          </span>
        }
        open={deleteModal.open}
        onOk={handleDelete}
        onCancel={() => setDeleteModal({ open: false, record: null })}
        okText="Eliminar"
        okButtonProps={{ danger: true }}
        cancelText="Cancelar"
        data-testid="modal-delete-record"
      >
        <p>¿Estás seguro que deseas eliminar este registro? Esta acción no se puede deshacer.</p>
      </Modal>
    </div>
  );
};

export default ModuleRecordsList;
