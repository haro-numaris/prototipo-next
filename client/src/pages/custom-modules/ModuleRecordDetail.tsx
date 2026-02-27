import React, { useEffect, useMemo, useState } from 'react';
import { Typography, Button, Tag, Modal, message, Dropdown, Table, Empty, Pagination } from 'antd';
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined, MoreOutlined, ExclamationCircleOutlined, SettingOutlined, InfoCircleOutlined, PaperClipOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useCustomModulesStore, RelatedListDefinition, ModuleRecordData } from '../../lib/customModulesStore';
import { RelatedListSection, AutoRelatedLists } from '../../components/common/RelatedListSection';
import { LocationDisplay } from '../../components/common/LocationPicker';
import type { LocationValue } from '../../components/common/LocationPicker';

const { Title, Text } = Typography;

const sectionCardStyle: React.CSSProperties = {
  border: '1px solid #E4E7EC',
  borderRadius: 16,
  overflow: 'hidden',
  marginBottom: 24,
};

const innerCardStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #f0f0f0',
  borderRadius: 8,
  padding: 20,
  marginBottom: 12,
};

const sectionHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  marginBottom: 16,
};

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

  useEffect(() => {
    if (template) {
      const allFields = template.sections && template.sections.length > 0
        ? template.sections.flatMap(s => s.fields)
        : (template.fields || []);
      const linkedModuleIds = new Set<string>();
      for (const f of allFields) {
        if (f.type === 'related_module' && f.settings?.linkedModule) {
          linkedModuleIds.add(f.settings.linkedModule);
        }
      }
      linkedModuleIds.forEach(id => {
        fetchRecords(id);
        fetchTemplates(id);
      });
    }
  }, [template]);

  const sections = useMemo(() => {
    if (!template) return [];
    if (template.sections && template.sections.length > 0) {
      return template.sections.map(s => ({ id: s.id, title: s.name, fields: s.fields }));
    }
    if (template.fields && template.fields.length > 0) {
      return [{ id: 'default', title: 'Campos', fields: template.fields }];
    }
    return [];
  }, [template]);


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

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getFieldDisplayValue = (fieldKey: string, value: any, fieldDef?: any) => {
    if (value === null || value === undefined || value === '') return '-';
    if (typeof value === 'boolean') return value ? 'Sí' : 'No';
    if (Array.isArray(value)) return value.join(', ');
    if (fieldDef?.type === 'related_module' && fieldDef?.settings?.linkedModule) {
      const linkedModuleId = fieldDef.settings.linkedModule;
      const linkedRecords = records[linkedModuleId] || [];
      const linkedRecord = linkedRecords.find(r => r.id === value);
      if (linkedRecord) {
        return linkedRecord.values?.['sys_name_id'] || linkedRecord.values?.['nombre'] || String(value).substring(0, 8);
      }
      return String(value).substring(0, 8);
    }
    return String(value);
  };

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

  const [previewFile, setPreviewFile] = useState<{ url: string; name: string; type: string } | null>(null);

  const isImageFile = (name: string) => /\.(jpg|jpeg|png|gif|webp|svg|bmp)$/i.test(name);

  const renderFileLinks = (files: any[]) => {
    if (!Array.isArray(files) || files.length === 0) return <Text style={{ color: '#8c8c8c' }}>-</Text>;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {files.map((f: any, i: number) => (
          <div key={f.uid || i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <PaperClipOutlined style={{ fontSize: 13, color: '#8c8c8c' }} />
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); setPreviewFile({ url: f.url, name: f.name, type: f.type || '' }); }}
              style={{ fontSize: 13, color: '#1867FF' }}
              data-testid={`link-file-${f.name}`}
            >
              {f.name}
            </a>
          </div>
        ))}
      </div>
    );
  };

  const renderFieldValue = (field: any) => {
    const fieldVal = record.values?.[field.key];
    if (field.type === 'location' && fieldVal && typeof fieldVal === 'object' && fieldVal.lat != null) {
      return (
        <div key={field.id} style={{ gridColumn: '1 / -1' }}>
          <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 4 }}>{field.label}</Text>
          <LocationDisplay value={fieldVal as LocationValue} />
        </div>
      );
    }
    if (field.type === 'image' || field.type === 'file') {
      const files = Array.isArray(fieldVal) ? fieldVal : [];
      return (
        <div key={field.id} style={{ gridColumn: field.colSpan === 2 ? '1 / -1' : undefined }}>
          <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 4 }}>{field.label}</Text>
          {renderFileLinks(files)}
        </div>
      );
    }
    return (
      <div key={field.id} style={{ gridColumn: field.type === 'textarea' ? '1 / -1' : undefined }}>
        <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 4 }}>{field.label}</Text>
        <Text data-testid={`text-field-${field.key}`} style={{ fontWeight: 500 }}>
          {getFieldDisplayValue(field.key, fieldVal, field)}
        </Text>
      </div>
    );
  };

  const recordTitle = record.values?.['sys_name_id'] || record.values?.['nombre'] || `${module?.recordName || 'Registro'} — ${record.id.substring(0, 8)}`;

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
            {recordTitle}
          </Title>
          {(record.tags || []).length > 0 && (
            <div style={{ display: 'flex', gap: 4 }}>
              {(record.tags || []).map(tagId => {
                const tagData = moduleTags.find(t => t.id === tagId);
                return tagData ? (
                  <Tag key={tagId} color={tagData.color || '#1890ff'} style={{ borderRadius: 4, margin: 0 }}>
                    {tagData.name}
                  </Tag>
                ) : null;
              })}
            </div>
          )}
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

      <div style={{ flex: 1, overflow: 'auto', padding: 24, background: '#fafafa' }}>
        {sections.map(section => {
          const visibleFields = section.fields.filter(f => !f.locked);
          if (visibleFields.length === 0) return null;
          return (
            <div key={section.id} style={sectionCardStyle}>
              <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
                <Text strong style={{ fontSize: 15, color: '#1D2939' }}>{section.title}</Text>
              </div>
              <div style={{ padding: 24 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  {visibleFields.map(field => renderFieldValue(field))}
                </div>
              </div>
            </div>
          );
        })}

        <div style={sectionCardStyle}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
            <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Información de sistema</Text>
          </div>
          <div style={{ padding: 24 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 4 }}>Plantilla</Text>
                <Text style={{ fontWeight: 500 }}>{template?.name || record.templateId.substring(0, 8)}</Text>
              </div>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 4 }}>ID</Text>
                <Text style={{ fontFamily: 'monospace' }}>{record.id.substring(0, 8)}</Text>
              </div>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 4 }}>Creado por</Text>
                <Text>{record.createdBy}</Text>
              </div>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 4 }}>Fecha de creación</Text>
                <Text>{formatDate(record.createdAt)}</Text>
              </div>
              {record.updatedBy && (
                <div>
                  <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 4 }}>Actualizado por</Text>
                  <Text>{record.updatedBy}</Text>
                </div>
              )}
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 4 }}>Última actualización</Text>
                <Text>{formatDate(record.updatedAt)}</Text>
              </div>
            </div>
          </div>
        </div>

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

        {moduleId && record && (
          <AutoRelatedLists
            targetModuleId={moduleId}
            currentRecordId={record.id}
            excludeRelatedListIds={(template?.relatedLists || []).filter(rl => rl.isActive).map(rl => rl.id)}
          />
        )}
      </div>

      <div
        data-testid="ab-test-button"
        style={{
          position: 'fixed',
          bottom: 24,
          left: 24,
          zIndex: 1000,
          background: '#1a1a1a',
          borderRadius: 20,
          padding: '4px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
          userSelect: 'none',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            padding: '6px 16px',
            borderRadius: 20,
            fontSize: 13,
            fontWeight: 500,
            cursor: 'default',
            color: '#1a1a1a',
            background: '#fff',
          }}
        >
          Versión A
        </div>
        <div
          style={{
            padding: '6px 16px',
            borderRadius: 20,
            fontSize: 13,
            fontWeight: 500,
            cursor: 'pointer',
            color: '#999',
            background: 'transparent',
          }}
        >
          Versión B
        </div>
      </div>

      <Modal
        open={!!previewFile}
        onCancel={() => setPreviewFile(null)}
        footer={null}
        title={previewFile?.name}
        centered
        width={720}
        styles={{ body: { padding: '16px 24px', textAlign: 'center' } }}
      >
        {previewFile && isImageFile(previewFile.name) ? (
          <img
            src={previewFile.url}
            alt={previewFile.name}
            style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain', borderRadius: 8 }}
          />
        ) : previewFile ? (
          <div style={{ padding: 32, textAlign: 'center' }}>
            <PaperClipOutlined style={{ fontSize: 48, color: '#8c8c8c', marginBottom: 16 }} />
            <div>
              <Text style={{ fontSize: 15, display: 'block', marginBottom: 12 }}>{previewFile.name}</Text>
              <Button type="primary" href={previewFile.url} target="_blank" rel="noopener noreferrer">
                Descargar archivo
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default ModuleRecordDetail;
