import React, { useEffect, useState, useMemo } from 'react';
import { Typography, Button, Tag, Modal, message, Dropdown, Table, Empty } from 'antd';
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined, MoreOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useCustomModulesStore, RelatedListDefinition, ModuleRecordData } from '../../lib/customModulesStore';
import { ConfigCard } from '../../components/common/ConfigComponents';

const { Title, Text } = Typography;

function RelatedListSection({ rl, currentRecordId }: { rl: RelatedListDefinition; currentRecordId: string }) {
  const navigate = useNavigate();
  const { records, fetchRecords, templates, fetchTemplates, modules } = useCustomModulesStore();
  const [page, setPage] = useState(1);

  const srcModule = modules.find(m => m.id === rl.sourceModuleId);

  useEffect(() => {
    if (rl.sourceModuleId) {
      fetchRecords(rl.sourceModuleId);
      fetchTemplates(rl.sourceModuleId);
    }
  }, [rl.sourceModuleId]);

  const sourceRecords = rl.sourceModuleId ? (records[rl.sourceModuleId] || []) : [];
  const sourceTemplates = rl.sourceModuleId ? (templates[rl.sourceModuleId] || []) : [];

  const sourceFields = useMemo(() => {
    if (sourceTemplates.length === 0) return [];
    const tmpl = sourceTemplates.find(t => t.isActive) || sourceTemplates[0];
    if (tmpl.sections && tmpl.sections.length > 0) {
      return tmpl.sections.flatMap(s => s.fields.filter(f => !f.locked));
    }
    return (tmpl.fields || []).filter(f => !f.locked);
  }, [sourceTemplates]);

  const filteredRecords = useMemo(() => {
    if (!rl.sourceFieldKey) return [];
    return sourceRecords.filter(r => {
      const val = r.values?.[rl.sourceFieldKey];
      return val === currentRecordId;
    });
  }, [sourceRecords, rl.sourceFieldKey, currentRecordId]);

  const sortedRecords = useMemo(() => {
    if (!rl.sortBy) return filteredRecords;
    return [...filteredRecords].sort((a, b) => {
      const aVal = a.values?.[rl.sortBy!] ?? '';
      const bVal = b.values?.[rl.sortBy!] ?? '';
      const cmp = String(aVal).localeCompare(String(bVal));
      return rl.sortDir === 'desc' ? -cmp : cmp;
    });
  }, [filteredRecords, rl.sortBy, rl.sortDir]);

  const displayCols = rl.displayColumns.length > 0
    ? rl.displayColumns
    : sourceFields.slice(0, 4).map(f => f.key);

  const columns = displayCols.map(colKey => {
    const fieldDef = sourceFields.find(f => f.key === colKey);
    return {
      title: fieldDef?.label || colKey,
      dataIndex: colKey,
      key: colKey,
      render: (_: any, rec: ModuleRecordData) => {
        const val = rec.values?.[colKey];
        if (val === null || val === undefined || val === '') return <Text style={{ color: '#98A2B3' }}>—</Text>;
        if (typeof val === 'boolean') return val ? 'Sí' : 'No';
        if (Array.isArray(val)) return val.join(', ');
        return String(val);
      },
    };
  });

  const isSourceInactive = srcModule?.status === 'INACTIVE';

  return (
    <ConfigCard>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16 }}>🔗</span>
          <Title level={5} style={{ margin: 0, fontWeight: 600 }}>{rl.title}</Title>
          {isSourceInactive ? (
            <Tag color="default" style={{ borderRadius: 4 }}>Inactivo</Tag>
          ) : (
            <Tag style={{ borderRadius: 4 }}>{filteredRecords.length}</Tag>
          )}
        </div>
        {srcModule && !isSourceInactive && (
          <Button
            size="small"
            type="link"
            onClick={() => navigate(`/modulos/${rl.sourceModuleId}/registros`)}
            data-testid={`link-related-list-module-${rl.id}`}
          >
            Ver módulo
          </Button>
        )}
      </div>
      {isSourceInactive ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <Text style={{ color: '#98A2B3' }}>
              El módulo origen está inactivo. Actívalo para ver los registros relacionados.
            </Text>
          }
        />
      ) : filteredRecords.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={<Text style={{ color: '#98A2B3' }}>Sin registros relacionados</Text>}
        />
      ) : (
        <Table
          dataSource={sortedRecords}
          columns={columns}
          rowKey="id"
          size="small"
          pagination={sortedRecords.length > rl.pageSize ? {
            current: page,
            pageSize: rl.pageSize,
            total: sortedRecords.length,
            onChange: setPage,
            showSizeChanger: false,
            size: 'small',
          } : false}
          onRow={(rec) => ({
            style: { cursor: 'pointer' },
            onClick: () => navigate(`/modulos/${rl.sourceModuleId}/registros/${rec.id}`),
          })}
          data-testid={`table-related-list-${rl.id}`}
          style={{ borderRadius: 8, overflow: 'hidden' }}
        />
      )}
    </ConfigCard>
  );
}

const ModuleRecordDetail: React.FC = () => {
  const navigate = useNavigate();
  const { moduleId, recordId } = useParams<{ moduleId: string; recordId: string }>();

  const {
    modules, fetchModules,
    records, fetchRecords,
    templates, fetchTemplates,
    tags, fetchTags,
    deleteRecord,
  } = useCustomModulesStore();

  useEffect(() => {
    if (!modules.length) fetchModules();
    if (moduleId) {
      fetchRecords(moduleId);
      fetchTemplates(moduleId);
      fetchTags(moduleId);
    }
  }, [moduleId]);

  const module = modules.find(m => m.id === moduleId);
  const moduleRecords = moduleId ? (records[moduleId] || []) : [];
  const moduleTemplates = moduleId ? (templates[moduleId] || []) : [];
  const moduleTags = moduleId ? (tags[moduleId] || []) : [];
  const record = moduleRecords.find(r => r.id === recordId);
  const template = record ? moduleTemplates.find(t => t.id === record.templateId) : null;

  const handleDelete = () => {
    Modal.confirm({
      title: 'Eliminar registro',
      icon: <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />,
      content: '¿Estás seguro que deseas eliminar este registro? Esta acción no se puede deshacer.',
      okText: 'Eliminar',
      okButtonProps: { danger: true },
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          if (moduleId && recordId) {
            await deleteRecord(recordId, moduleId);
            message.success('Registro eliminado correctamente');
            navigate(`/modulos/${moduleId}/registros`);
          }
        } catch {
          message.error('Error al eliminar el registro');
        }
      },
    });
  };

  if (!record) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Text style={{ color: '#8c8c8c' }}>Registro no encontrado</Text>
      </div>
    );
  }

  const menuItems = [
    { type: 'divider' as const },
    {
      key: 'delete',
      label: 'Eliminar',
      icon: <DeleteOutlined />,
      danger: true,
      onClick: handleDelete,
    },
  ];

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getFieldDisplayValue = (fieldKey: string, value: any) => {
    if (value === null || value === undefined || value === '') return '-';
    if (typeof value === 'boolean') return value ? 'Sí' : 'No';
    if (Array.isArray(value)) return value.join(', ');
    return String(value);
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{
        background: '#fff',
        padding: '16px 24px',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(`/modulos/${moduleId}/registros`)}
            style={{ borderRadius: 8 }}
            data-testid="button-back"
          />
          <Title level={4} style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>
            {module?.recordName || 'Registro'} — {record.id.substring(0, 8)}
          </Title>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button
            onClick={() => navigate(`/modulos/${moduleId}/registros/${recordId}/editar`)}
            icon={<EditOutlined />}
            data-testid="button-edit"
          >
            Editar
          </Button>
          <Dropdown menu={{ items: menuItems }} trigger={['click']}>
            <Button icon={<MoreOutlined />} data-testid="button-more-options" />
          </Dropdown>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24, background: '#fff' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <ConfigCard>
            <Title level={5} style={{ margin: '0 0 20px 0', fontWeight: 600 }}>Información del registro</Title>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Plantilla:</Text>
                <Text style={{ fontWeight: 500 }}>{template?.name || record.templateId.substring(0, 8)}</Text>
              </div>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>ID:</Text>
                <Text style={{ fontFamily: 'monospace' }}>{record.id.substring(0, 8)}</Text>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 4 }}>Etiquetas:</Text>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {(record.tags || []).length === 0 && <Text style={{ color: '#8c8c8c' }}>Sin etiquetas</Text>}
                  {(record.tags || []).map(tagId => {
                    const tagData = moduleTags.find(t => t.id === tagId);
                    return tagData ? (
                      <Tag key={tagId} color={tagData.color || '#1890ff'} style={{ borderRadius: 4 }}>
                        {tagData.name}
                      </Tag>
                    ) : null;
                  })}
                </div>
              </div>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Creado por:</Text>
                <Text>{record.createdBy}</Text>
              </div>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Fecha de creación:</Text>
                <Text>{formatDate(record.createdAt)}</Text>
              </div>
              {record.updatedBy && (
                <div>
                  <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Actualizado por:</Text>
                  <Text>{record.updatedBy}</Text>
                </div>
              )}
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Última actualización:</Text>
                <Text>{formatDate(record.updatedAt)}</Text>
              </div>
            </div>
          </ConfigCard>

          {template && template.fields.length > 0 && (
            <ConfigCard>
              <Title level={5} style={{ margin: '0 0 20px 0', fontWeight: 600 }}>Valores del formulario</Title>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                {template.fields.map(field => (
                  <div key={field.id} style={{ gridColumn: field.type === 'textarea' ? '1 / -1' : undefined }}>
                    <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>{field.label}:</Text>
                    <Text data-testid={`text-field-${field.key}`}>
                      {getFieldDisplayValue(field.key, record.values?.[field.key])}
                    </Text>
                  </div>
                ))}
              </div>
            </ConfigCard>
          )}

          {template && (template.relatedLists || []).filter(rl => rl.isActive).length > 0 && (
            <>
              {(template.relatedLists || [])
                .filter(rl => rl.isActive)
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map(rl => (
                  <RelatedListSection key={rl.id} rl={rl} currentRecordId={record.id} />
                ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModuleRecordDetail;
