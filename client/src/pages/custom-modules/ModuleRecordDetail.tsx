import React, { useEffect, useState, useMemo } from 'react';
import { Typography, Button, Tag, Modal, message, Dropdown, Table, Empty, Pagination } from 'antd';
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined, MoreOutlined, ExclamationCircleOutlined, SettingOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { ChevronDown, ChevronUp } from 'lucide-react';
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
  const [expandedPanels, setExpandedPanels] = useState<string[]>([]);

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

  const sectionKeys = useMemo(() => {
    const keys = ['detalles'];
    sections.forEach(s => keys.push(`section-${s.id}`));
    return keys;
  }, [sections]);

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

  const toggleAllPanels = () => {
    if (expandedPanels.length === sectionKeys.length) {
      setExpandedPanels([]);
    } else {
      setExpandedPanels([...sectionKeys]);
    }
  };

  const togglePanel = (key: string) => {
    setExpandedPanels(prev =>
      prev.includes(key)
        ? prev.filter(k => k !== key)
        : [...prev, key]
    );
  };

  if (!record) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Text style={{ color: '#8c8c8c' }}>Registro no encontrado</Text>
      </div>
    );
  }

  const allExpanded = expandedPanels.length === sectionKeys.length;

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

  const renderDetallesContent = () => (
    <div style={{ padding: 24 }}>
      <div style={innerCardStyle}>
        <div style={sectionHeaderStyle}>
          <InfoCircleOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Datos del registro</Text>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div>
            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Plantilla:</Text>
            <Text style={{ fontWeight: 500 }}>{template?.name || record.templateId.substring(0, 8)}</Text>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>ID:</Text>
            <Text style={{ fontFamily: 'monospace' }}>{record.id.substring(0, 8)}</Text>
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
      </div>

      <div style={{ ...innerCardStyle, marginBottom: 0 }}>
        <div style={sectionHeaderStyle}>
          <SettingOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Etiquetas</Text>
        </div>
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
    </div>
  );

  const renderSectionContent = (section: { id: string; title: string; fields: any[] }) => () => (
    <div style={{ padding: 24 }}>
      <div style={{ ...innerCardStyle, marginBottom: 0 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {section.fields.filter(f => !f.locked).map(field => {
            const fieldVal = record.values?.[field.key];
            if (field.type === 'location' && fieldVal && typeof fieldVal === 'object' && fieldVal.lat != null) {
              return (
                <div key={field.id} style={{ gridColumn: '1 / -1' }}>
                  <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>{field.label}:</Text>
                  <LocationDisplay value={fieldVal as LocationValue} />
                </div>
              );
            }
            return (
              <div key={field.id} style={{ gridColumn: field.type === 'textarea' ? '1 / -1' : undefined }}>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>{field.label}:</Text>
                <Text data-testid={`text-field-${field.key}`} style={{ fontWeight: 500 }}>
                  {getFieldDisplayValue(field.key, fieldVal, field)}
                </Text>
              </div>
            );
          })}
          {section.fields.filter(f => !f.locked).length === 0 && (
            <Text style={{ color: '#8c8c8c' }}>Sin campos en esta sección</Text>
          )}
        </div>
      </div>
    </div>
  );

  const accordionSections = [
    { key: 'detalles', label: 'Detalles del registro', content: renderDetallesContent },
    ...sections.map(s => ({
      key: `section-${s.id}`,
      label: s.title,
      content: renderSectionContent(s),
    })),
  ];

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
        <div style={sectionCardStyle}>
          <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Información general</Text>
            <Button
              type="link"
              onClick={toggleAllPanels}
              style={{ color: '#1867FF', padding: 0, height: 'auto', display: 'flex', alignItems: 'center', gap: 4 }}
              data-testid="button-toggle-all"
            >
              {allExpanded ? 'Cerrar todo' : 'Abrir todo'}
              {allExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </Button>
          </div>

          <div style={{ padding: '0 24px 24px' }}>
            {accordionSections.map((section) => {
              const isExpanded = expandedPanels.includes(section.key);
              return (
                <div key={section.key} style={{ marginBottom: 12 }}>
                  <div
                    onClick={() => togglePanel(section.key)}
                    style={{
                      background: '#F5F5F5',
                      borderRadius: 12,
                      padding: '14px 20px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      transition: 'background 0.2s',
                    }}
                    data-testid={`panel-header-${section.key}`}
                  >
                    <Text strong style={{ fontSize: 14, color: '#1D2939' }}>{section.label}</Text>
                    {isExpanded ? <ChevronUp size={16} color="#667085" /> : <ChevronDown size={16} color="#667085" />}
                  </div>
                  {isExpanded && (
                    <div style={{ background: '#fff', borderRadius: '0 0 12px 12px' }} data-testid={`panel-content-${section.key}`}>
                      {section.content()}
                    </div>
                  )}
                </div>
              );
            })}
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
    </div>
  );
};

export default ModuleRecordDetail;
