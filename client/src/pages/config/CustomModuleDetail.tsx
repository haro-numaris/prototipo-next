import React, { useState, useEffect, useMemo } from 'react';
import {
  Table, Badge, Button, Typography, Input, Modal, message, Dropdown, Empty, Tag, Space, Switch, Select, Tooltip, Form
} from 'antd';
import {
  EditOutlined, DeleteOutlined, PlusOutlined, MoreOutlined, ArrowLeftOutlined, ExclamationCircleOutlined,
  StopOutlined, CheckCircleOutlined, UnorderedListOutlined, InfoCircleOutlined, SettingOutlined, TagOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useCustomModulesStore, TagDefinitionData, ModuleTemplateData, ModuleFieldDefinitionData, FieldUsageDetails } from '../../lib/customModulesStore';
import { CustomPagination } from '../../components/common/CustomPagination';

const MAX_ACTIVE_TEMPLATES = 10;

const { Title, Text } = Typography;

const PREDEFINED_COLORS = ['#1867FF', '#52c41a', '#faad14', '#ff4d4f', '#722ed1', '#13c2c2', '#eb2f96', '#fa8c16', '#2f54eb', '#a0d911'];

const MODULE_ICON_OPTIONS = [
  '🚛', '🚗', '🚙', '🏎️', '🚕', '🚌', '🚐', '🏍️',
  '📡', '📍', '📦', '📋', '📊', '📈', '🔧', '⚙️',
  '👷', '👤', '🏢', '🏭', '🛠️', '🔔', '📝', '🗂️',
  '💰', '🎯', '🔒', '⛽', '🗺️', '📅', '✅', '⚠️',
];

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

const CustomModuleDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id: moduleId } = useParams<{ id: string }>();
  const {
    modules, fetchModules, tags, fetchTags, createTag, updateTag, deleteTag,
    templates, fetchTemplates, deleteTemplate, updateTemplate, duplicateTemplate,
    updateModule, deactivateModule, activateModule, deleteModule,
    fieldDefinitions, fetchFieldDefinitions, updateFieldDefinition, deleteFieldDefinition, getFieldUsageDetails,
    records, fetchRecords,
  } = useCustomModulesStore();

  const module = modules.find(m => m.id === moduleId);
  const moduleTags = moduleId ? tags[moduleId] || [] : [];
  const moduleTemplates = moduleId ? templates[moduleId] || [] : [];
  const moduleRecords = moduleId ? records[moduleId] || [] : [];

  const isReferencedByOtherModules = useMemo(() => {
    if (!moduleId) return false;
    return Object.entries(templates).some(([mId, tpls]) => {
      if (mId === moduleId) return false;
      return (tpls || []).some(tpl => {
        const allFields = tpl.sections
          ? tpl.sections.flatMap(s => s.fields)
          : tpl.fields || [];
        return allFields.some(f => f.type === 'related_module' && f.settings?.linkedModule === moduleId);
      });
    });
  }, [moduleId, templates]);

  const canDeleteModule = moduleRecords.length === 0 && !isReferencedByOtherModules;

  const [renameModal, setRenameModal] = useState(false);
  const [renameIcon, setRenameIcon] = useState('');
  const [renameModuleName, setRenameModuleName] = useState('');
  const [renameRecordName, setRenameRecordName] = useState('');
  const [deleteModuleModal, setDeleteModuleModal] = useState(false);
  const [tagModal, setTagModal] = useState(false);
  const [editingTag, setEditingTag] = useState<TagDefinitionData | null>(null);
  const [tagName, setTagName] = useState('');
  const [tagColor, setTagColor] = useState(PREDEFINED_COLORS[0]);
  const [deleteTagModal, setDeleteTagModal] = useState<{ open: boolean; tag: TagDefinitionData | null }>({ open: false, tag: null });
  const [deleteTemplateModal, setDeleteTemplateModal] = useState<{ open: boolean; template: ModuleTemplateData | null }>({ open: false, template: null });
  const [templatePage, setTemplatePage] = useState(1);
  const [limitModal, setLimitModal] = useState(false);
  const [usageModal, setUsageModal] = useState<{ open: boolean; field: ModuleFieldDefinitionData | null; details: FieldUsageDetails | null }>({ open: false, field: null, details: null });
  const [deleteFieldModal, setDeleteFieldModal] = useState<{ open: boolean; field: ModuleFieldDefinitionData | null }>({ open: false, field: null });
  const [editFieldModal, setEditFieldModal] = useState<{ open: boolean; field: ModuleFieldDefinitionData | null }>({ open: false, field: null });
  const [editFieldLabel, setEditFieldLabel] = useState('');
  const [editFieldSettings, setEditFieldSettings] = useState<any>({});
  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);

  useEffect(() => {
    if (!modules.length) fetchModules();
    if (moduleId) {
      fetchTags(moduleId);
      fetchTemplates(moduleId);
      fetchFieldDefinitions(moduleId);
      fetchRecords(moduleId);
    }
  }, [moduleId, fetchModules, fetchTags, fetchTemplates, fetchFieldDefinitions, fetchRecords, modules.length]);

  const moduleFields = useMemo(() => {
    const stored = moduleId ? fieldDefinitions[moduleId] || [] : [];
    if (stored.length > 0) return stored;
    const defaultTemplate = moduleTemplates.find(t => t.name === 'Predeterminada') || moduleTemplates[0];
    if (!defaultTemplate) return [];
    const activeFields = defaultTemplate.sections
      ? defaultTemplate.sections.flatMap(s => s.fields)
      : defaultTemplate.fields || [];
    const unusedFieldsList = defaultTemplate.unusedFields || [];
    const result = activeFields.map((f, i) => ({
      id: `tpl-${i}`,
      moduleId: moduleId || '',
      key: f.key,
      label: f.label,
      type: f.type,
      isActive: true,
      isSystem: false,
      usedInTemplates: 1,
      usage: { templates: 1, reports: 0 },
      usedInReports: 0,
      settings: f.settings || {},
      createdAt: defaultTemplate.createdAt || '',
    }));
    const seenKeys = new Set(result.map(r => r.key));
    for (const f of unusedFieldsList) {
      if (!seenKeys.has(f.key)) {
        seenKeys.add(f.key);
        result.push({
          id: `tpl-unused-${f.key}`,
          moduleId: moduleId || '',
          key: f.key,
          label: f.label,
          type: f.type,
          isActive: false,
          isSystem: false,
          usedInTemplates: 0,
          usage: { templates: 0, reports: 0 },
          usedInReports: 0,
          settings: f.settings || {},
          createdAt: defaultTemplate.createdAt || '',
        });
      }
    }
    return result;
  }, [moduleId, fieldDefinitions, moduleTemplates]);

  const activeTemplateCount = useMemo(() => moduleTemplates.filter(t => t.isActive).length, [moduleTemplates]);
  const isAtTemplateLimit = activeTemplateCount >= MAX_ACTIVE_TEMPLATES;

  const filteredTemplates = moduleTemplates;

  const handleToggleTemplateActive = async (template: ModuleTemplateData) => {
    if (!template.isActive) {
      if (isAtTemplateLimit) {
        console.warn('[onReactivateTemplateBlockedByLimit]', {
          moduleId,
          activeCount: activeTemplateCount,
          timestamp: new Date().toISOString(),
        });
        setLimitModal(true);
        return;
      }
    }
    try {
      await updateTemplate(template.id, { isActive: !template.isActive });
      message.success(template.isActive ? 'Formulario desactivado' : 'Formulario activado');
    } catch (err: any) {
      if (err?.code === 'TEMPLATE_LIMIT_REACHED' || err?.message?.includes('plantillas activas')) {
        setLimitModal(true);
      } else {
        message.error('Error al cambiar estado');
      }
    }
  };

  const handleDuplicateTemplate = async (template: ModuleTemplateData) => {
    if (!moduleId) return;
    if (isAtTemplateLimit) {
      console.warn('[onDuplicateTemplateBlockedByLimit]', {
        moduleId,
        activeCount: activeTemplateCount,
        timestamp: new Date().toISOString(),
      });
      setLimitModal(true);
      return;
    }
    try {
      await duplicateTemplate(moduleId, template.id);
      message.success('Formulario duplicado');
    } catch (err: any) {
      if (err?.code === 'TEMPLATE_LIMIT_REACHED' || err?.message?.includes('plantillas activas')) {
        setLimitModal(true);
      } else {
        message.error('Error al duplicar formulario');
      }
    }
  };

  const handleNewTemplate = () => {
    if (isAtTemplateLimit) {
      console.warn('[onCreateTemplateBlockedByLimit]', {
        moduleId,
        activeCount: activeTemplateCount,
        timestamp: new Date().toISOString(),
      });
      setLimitModal(true);
      return;
    }
    navigate(`/usuarios/modulos-personalizados/${moduleId}/plantillas/new`);
  };

  const handleSaveTag = async () => {
    if (!tagName.trim() || !moduleId) return;
    try {
      if (editingTag) {
        await updateTag(editingTag.id, { name: tagName, color: tagColor });
        message.success('Etiqueta actualizada');
      } else {
        await createTag(moduleId, { name: tagName, color: tagColor });
        message.success('Etiqueta creada');
      }
      resetTagForm();
    } catch {
      message.error('Error al guardar la etiqueta');
    }
  };

  const handleDeleteTag = async () => {
    if (!deleteTagModal.tag || !moduleId) return;
    try {
      await deleteTag(deleteTagModal.tag.id, moduleId);
      message.success('Etiqueta eliminada');
    } catch {
      message.error('Error al eliminar la etiqueta');
    }
    setDeleteTagModal({ open: false, tag: null });
  };

  const handleToggleTag = async (tag: TagDefinitionData) => {
    try {
      await updateTag(tag.id, { isActive: !tag.isActive });
      message.success(tag.isActive ? 'Etiqueta desactivada' : 'Etiqueta activada');
    } catch {
      message.error('Error al actualizar la etiqueta');
    }
  };

  const handleDeleteTemplate = async () => {
    if (!deleteTemplateModal.template || !moduleId) return;
    try {
      await deleteTemplate(deleteTemplateModal.template.id, moduleId);
      message.success('Formulario eliminado');
    } catch {
      message.error('Error al eliminar el formulario');
    }
    setDeleteTemplateModal({ open: false, template: null });
  };

  const resetTagForm = () => {
    setTagModal(false);
    setEditingTag(null);
    setTagName('');
    setTagColor(PREDEFINED_COLORS[0]);
  };

  const openRenameModal = () => {
    if (!module) return;
    setRenameIcon(module.icon || '');
    setRenameModuleName(module.moduleName);
    setRenameRecordName(module.recordName || '');
    setRenameModal(true);
  };

  const handleRename = async () => {
    if (!moduleId) return;
    const trimmedName = renameModuleName.trim();
    if (trimmedName.length < 2 || trimmedName.length > 50) {
      message.error('El nombre del módulo debe tener entre 2 y 50 caracteres');
      return;
    }
    if (renameRecordName && renameRecordName.length > 50) {
      message.error('El nombre del registro no puede exceder 50 caracteres');
      return;
    }
    try {
      await updateModule(moduleId, {
        icon: renameIcon,
        moduleName: trimmedName,
        recordName: renameRecordName,
      });
      message.success('Módulo actualizado');
      setRenameModal(false);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Error al actualizar el módulo';
      message.error(msg);
    }
  };

  const handleToggleModule = async () => {
    if (!moduleId || !module) return;
    if (module.status === 'INACTIVE') {
      try {
        await activateModule(moduleId);
        message.success('Módulo activado');
      } catch {
        message.error('Error al cambiar el estado del módulo');
      }
    } else {
      setDeactivateModalOpen(true);
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!moduleId) return;
    try {
      await deactivateModule(moduleId);
      message.success('Módulo desactivado');
      setDeactivateModalOpen(false);
    } catch {
      message.error('Error al desactivar el módulo');
      setDeactivateModalOpen(false);
    }
  };

  const handleDeleteModule = async () => {
    if (!moduleId) return;
    try {
      await deleteModule(moduleId);
      message.success('Módulo eliminado');
      navigate('/usuarios/modulos-personalizados');
    } catch {
      message.error('Error al eliminar el módulo');
    }
    setDeleteModuleModal(false);
  };

  const openEditTag = (tag: TagDefinitionData) => {
    setEditingTag(tag);
    setTagName(tag.name);
    setTagColor(tag.color || PREDEFINED_COLORS[0]);
    setTagModal(true);
  };

  const paginatedTemplates = filteredTemplates.slice((templatePage - 1) * 10, templatePage * 10);

  const FIELD_TYPE_LABELS: Record<string, string> = {
    text: 'Texto', textarea: 'Área de texto', number: 'Número', date: 'Fecha', datetime: 'Fecha y hora',
    checkbox: 'Casilla', select: 'Selección', radio: 'Radio', multiselect: 'Multiselección',
    email: 'Email', phone: 'Teléfono', url: 'URL', currency: 'Moneda', measure: 'Medida',
    distance: 'Distancia', percentage: 'Porcentaje',
  };

  const getFieldStatus = (field: ModuleFieldDefinitionData): { label: string; color: string; badgeStatus: 'success' | 'processing' | 'default' } => {
    const totalUsage = (field.usage?.templates || 0);
    if (totalUsage > 0) return { label: 'En uso', color: '#52c41a', badgeStatus: 'success' };
    return { label: 'No usado', color: '#faad14', badgeStatus: 'processing' };
  };


  const fieldTypeOptions = useMemo(() => {
    const types = new Set(moduleFields.map(f => f.type));
    return Array.from(types).sort().map(t => ({ label: FIELD_TYPE_LABELS[t] || t, value: t }));
  }, [moduleFields]);

  const handleViewUsage = async (field: ModuleFieldDefinitionData) => {
    try {
      const details = await getFieldUsageDetails(field.id);
      setUsageModal({ open: true, field, details });
    } catch {
      message.error('Error al obtener el uso del campo');
    }
  };

  const handleDeleteField = async () => {
    if (!deleteFieldModal.field || !moduleId) return;
    try {
      await deleteFieldDefinition(deleteFieldModal.field.id, moduleId);
      message.success('Campo eliminado');
      setDeleteFieldModal({ open: false, field: null });
    } catch (e: any) {
      message.error(e.message || 'Error al eliminar el campo');
    }
  };


  const openEditField = (field: ModuleFieldDefinitionData) => {
    setEditFieldLabel(field.label);
    setEditFieldSettings(field.settings || {});
    setEditFieldModal({ open: true, field });
  };

  const handleSaveEditField = async () => {
    if (!editFieldModal.field || !moduleId) return;
    try {
      await updateFieldDefinition(editFieldModal.field.id, {
        label: editFieldLabel,
        settings: editFieldSettings,
      }, moduleId);
      await fetchFieldDefinitions(moduleId);
      message.success('Campo actualizado');
      setEditFieldModal({ open: false, field: null });
    } catch {
      message.error('Error al actualizar el campo');
    }
  };

  const fieldsInUse = useMemo(() => moduleFields.filter(f => {
    const totalUsage = f.usage?.templates || 0;
    return totalUsage > 0 || f.isSystem;
  }), [moduleFields]);

  const fieldsUnused = useMemo(() => moduleFields.filter(f => {
    const totalUsage = f.usage?.templates || 0;
    return totalUsage === 0 && !f.isSystem;
  }), [moduleFields]);

  const [fieldsTab, setFieldsTab] = useState<'in_use' | 'unused'>('in_use');
  const [showKeyColumn, setShowKeyColumn] = useState(false);

  const fieldColumnsInUse = [
    {
      title: 'Nombre del campo',
      dataIndex: 'label',
      key: 'label',
      width: showKeyColumn ? '35%' : '45%',
      render: (label: string, record: ModuleFieldDefinitionData) => (
        <Text data-testid={`text-field-name-${record.id}`} style={{ fontWeight: 500, color: '#1D2939' }}>{label}</Text>
      ),
    },
    ...(showKeyColumn ? [{
      title: 'Clave',
      dataIndex: 'key',
      key: 'fieldKey',
      width: '20%',
      render: (key: string) => (
        <Text style={{ fontSize: 12, fontFamily: 'monospace', color: '#667085' }}>{key}</Text>
      ),
    }] : []),
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
      width: '25%',
      filters: fieldTypeOptions.map(o => ({ text: o.label, value: o.value })),
      onFilter: (value: any, record: ModuleFieldDefinitionData) => record.type === value,
      render: (type: string) => (
        <Tag style={{ borderRadius: 4, fontSize: 12, margin: 0 }}>{FIELD_TYPE_LABELS[type] || type}</Tag>
      ),
    },
    {
      title: 'Formularios',
      key: 'templates',
      width: showKeyColumn ? '20%' : '30%',
      render: (_: any, record: ModuleFieldDefinitionData) => {
        const count = record.usage?.templates || 0;
        return count > 0 ? (
          <a data-testid={`link-field-templates-${record.id}`} onClick={() => handleViewUsage(record)} style={{ color: '#1867FF' }}>{count}</a>
        ) : (
          <Text style={{ color: '#98A2B3' }}>0</Text>
        );
      },
    },
  ];

  const fieldColumnsUnused = [
    {
      title: 'Nombre del campo',
      dataIndex: 'label',
      key: 'label',
      width: '45%',
      render: (label: string, record: ModuleFieldDefinitionData) => (
        <Text data-testid={`text-field-name-${record.id}`} style={{ fontWeight: 500, color: '#1D2939' }}>{label}</Text>
      ),
    },
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
      width: '25%',
      filters: fieldTypeOptions.map(o => ({ text: o.label, value: o.value })),
      onFilter: (value: any, record: ModuleFieldDefinitionData) => record.type === value,
      render: (type: string) => (
        <Tag style={{ borderRadius: 4, fontSize: 12, margin: 0 }}>{FIELD_TYPE_LABELS[type] || type}</Tag>
      ),
    },
    {
      title: 'Formularios',
      key: 'templates',
      width: '20%',
      render: () => (
        <Text style={{ color: '#98A2B3' }}>0</Text>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: 48,
      align: 'right' as const,
      render: (_: any, record: ModuleFieldDefinitionData) => (
        <Dropdown
          menu={{
            items: [
              {
                key: 'delete',
                label: 'Eliminar',
                icon: <DeleteOutlined />,
                danger: true,
                onClick: () => setDeleteFieldModal({ open: true, field: record }),
              },
            ],
          }}
          trigger={['click']}
        >
          <div style={{ cursor: 'pointer' }} data-testid={`button-field-actions-${record.id}`}>
            <MoreOutlined />
          </div>
        </Dropdown>
      ),
    },
  ];

  const templateColumns = [
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: ModuleTemplateData) => (
        <a
          data-testid={`link-template-${record.id}`}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/usuarios/modulos-personalizados/${moduleId}/plantillas/${record.id}`);
          }}
          style={{ color: '#1867FF', fontWeight: 500 }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Estado',
      dataIndex: 'isActive',
      key: 'status',
      width: '20%',
      render: (active: boolean) => (
        <Badge
          status={active ? 'success' : 'default'}
          text={active ? 'Activa' : 'Inactiva'}
          style={{ color: active ? '#3F3F3F' : '#8c8c8c' }}
        />
      ),
    },
    {
      title: 'Registros',
      dataIndex: 'recordsCreatedCount',
      key: 'records',
      width: '15%',
      render: (count: number) => <span style={{ color: '#3F3F3F', fontSize: 13 }}>{count ?? 0}</span>,
    },
    {
      title: 'Creado por',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: '15%',
      render: (text: string) => <span style={{ color: '#3F3F3F', fontSize: 13 }}>{text || '-'}</span>,
    },
    {
      title: '',
      key: 'actions',
      width: 48,
      align: 'right' as const,
      render: (_: any, record: ModuleTemplateData) => (
        <Dropdown
          menu={{
            items: [
              {
                key: 'edit',
                label: 'Editar',
                icon: <EditOutlined />,
                onClick: () => navigate(`/usuarios/modulos-personalizados/${moduleId}/plantillas/${record.id}`)
              },
              {
                key: 'toggle-active',
                label: record.isActive ? 'Desactivar' : 'Activar',
                icon: record.isActive ? <StopOutlined /> : <CheckCircleOutlined />,
                onClick: () => handleToggleTemplateActive(record),
              },
              { type: 'divider' as const },
              {
                key: 'delete',
                label: 'Eliminar',
                icon: <DeleteOutlined />,
                danger: true,
                onClick: () => setDeleteTemplateModal({ open: true, template: record })
              },
            ]
          }}
          trigger={['click']}
        >
          <div
            data-testid={`button-template-actions-${record.id}`}
            onClick={(e) => e.stopPropagation()}
            style={{ cursor: 'pointer', textAlign: 'center' }}
          >
            <MoreOutlined style={{ fontSize: 16 }} />
          </div>
        </Dropdown>
      ),
    },
  ];

  if (!module) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Text>Módulo no encontrado</Text>
      </div>
    );
  }

  // No accordion sections needed - info is shown directly, etiquetas/plantillas as separate cards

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
            onClick={() => navigate('/usuarios/modulos-personalizados')}
            style={{ borderRadius: 8 }}
            data-testid="button-back"
          />
          <Title level={4} style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>
            {module.moduleName}
          </Title>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Dropdown
            menu={{
              items: [
                {
                  key: 'rename',
                  label: 'Renombrar',
                  icon: <EditOutlined />,
                  onClick: openRenameModal,
                },
                {
                  key: 'toggle',
                  label: (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 160 }}>
                      <Switch
                        size="small"
                        checked={module.status !== 'INACTIVE'}
                        onChange={(e) => { e; handleToggleModule(); }}
                      />
                      <span>{module.status === 'INACTIVE' ? 'Activar módulo' : 'Desactivar módulo'}</span>
                    </div>
                  ),
                },
                { type: 'divider' as const },
                {
                  key: 'delete',
                  label: canDeleteModule ? 'Eliminar módulo' : `Eliminar módulo${moduleRecords.length > 0 ? ' (tiene registros)' : ''}${isReferencedByOtherModules ? ' (referenciado)' : ''}`,
                  icon: <DeleteOutlined />,
                  danger: true,
                  disabled: !canDeleteModule,
                  onClick: () => setDeleteModuleModal(true),
                },
              ],
            }}
            trigger={['click']}
          >
            <Button icon={<MoreOutlined />} data-testid="button-more-options" />
          </Dropdown>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24, background: '#fff' }}>
        <div id="section-info" style={sectionCardStyle}>
          <div style={{ padding: '20px 24px' }}>
            <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Información general</Text>
          </div>
          <div style={{ padding: '0 24px 24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre en plural</Text>
                <Text data-testid="text-module-name" style={{ fontWeight: 500 }}>{module.moduleName}</Text>
              </div>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre en singular</Text>
                <Text data-testid="text-record-name" style={{ fontWeight: 500 }}>{module.recordName || 'Registro'}</Text>
              </div>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Estado</Text>
                <div data-testid="text-status">
                  <Badge status={module.active ? 'success' : 'default'} text={module.active ? 'Activo' : 'Inactivo'} />
                </div>
              </div>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>API Name</Text>
                <Text data-testid="text-api-name" style={{ fontWeight: 500, fontFamily: 'monospace', fontSize: 13 }}>
                  {module.moduleName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}
                </Text>
              </div>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 2 }}>Creado por:</Text>
                <Text data-testid="text-created-by" style={{ fontWeight: 500 }}>{module.createdBy || '-'}{module.createdAt ? `  ${module.createdAt}` : ''}</Text>
              </div>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 2 }}>Modificado por:</Text>
                <Text data-testid="text-modified-by" style={{ fontWeight: 500 }}>{module.updatedAt ? (module.createdBy || '-') : '-'}{module.updatedAt ? `  ${module.updatedAt}` : ''}</Text>
              </div>
            </div>
          </div>
        </div>

        <div id="section-templates" style={sectionCardStyle}>
          <div style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <Text strong style={{ fontSize: 15, color: '#1D2939' }}>
                  Formularios{' '}
                  <span
                    data-testid="text-active-template-count"
                    style={{
                      fontSize: 13,
                      fontWeight: 400,
                      color: isAtTemplateLimit ? '#cf1322' : '#667085',
                      marginLeft: 4,
                    }}
                  >
                    {activeTemplateCount}/{MAX_ACTIVE_TEMPLATES}
                  </span>
                </Text>
              </div>
              <Button
                data-testid="button-new-template"
                onClick={handleNewTemplate}
                style={{ color: '#1867FF', borderColor: '#1867FF', height: 32, width: 120, fontWeight: 500, padding: 0 }}
              >
                Nuevo formulario
              </Button>
            </div>
          </div>
          <div style={{ padding: '0 24px 24px' }}>
            <Table
              className="module-table"
              columns={templateColumns}
              dataSource={paginatedTemplates}
              rowKey="id"
              pagination={false}
              size="middle"
              locale={{ emptyText: <Empty description="Aún no hay formularios" data-testid="text-empty-templates" /> }}
              onRow={(record) => ({
                onClick: () => navigate(`/usuarios/modulos-personalizados/${moduleId}/plantillas/${record.id}`),
                style: { cursor: 'pointer' }
              })}
            />
            {filteredTemplates.length > 10 && (
              <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center' }}>
                <CustomPagination
                  current={templatePage}
                  pageSize={10}
                  total={filteredTemplates.length}
                  onChange={(page) => setTemplatePage(page)}
                  itemName="Formularios"
                />
              </div>
            )}
          </div>
        </div>

        <div id="section-fields" style={{ ...sectionCardStyle, marginTop: 16 }}>
          <div style={{ padding: '20px 24px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Campos del módulo</Text>
            </div>
            <div style={{ display: 'flex', gap: 0, marginTop: 16, borderBottom: '1px solid #E4E7EC' }}>
              <div
                data-testid="tab-fields-in-use"
                onClick={() => setFieldsTab('in_use')}
                style={{
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: fieldsTab === 'in_use' ? 600 : 400,
                  color: fieldsTab === 'in_use' ? '#1867FF' : '#667085',
                  borderBottom: fieldsTab === 'in_use' ? '2px solid #1867FF' : '2px solid transparent',
                  marginBottom: -1,
                }}
              >
                Campos en uso {fieldsInUse.length > 0 && <span style={{ color: '#98A2B3', fontWeight: 400 }}>({fieldsInUse.length})</span>}
              </div>
              <div
                data-testid="tab-fields-unused"
                onClick={() => setFieldsTab('unused')}
                style={{
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: fieldsTab === 'unused' ? 600 : 400,
                  color: fieldsTab === 'unused' ? '#1867FF' : '#667085',
                  borderBottom: fieldsTab === 'unused' ? '2px solid #1867FF' : '2px solid transparent',
                  marginBottom: -1,
                }}
              >
                Campos sin utilizar {fieldsUnused.length > 0 && <span style={{ color: '#98A2B3', fontWeight: 400 }}>({fieldsUnused.length})</span>}
              </div>
            </div>
          </div>
          <div style={{ padding: '16px 24px 24px' }}>
            {fieldsTab === 'in_use' ? (
              <Table
                className="module-table"
                columns={fieldColumnsInUse}
                dataSource={fieldsInUse}
                rowKey="id"
                pagination={false}
                size="middle"
                locale={{
                  emptyText: (
                    <div style={{ textAlign: 'center', padding: '32px 0' }} data-testid="text-empty-fields-in-use">
                      <Empty description="No hay campos en uso" />
                      <div style={{ color: '#98A2B3', fontSize: 13, marginTop: 8 }}>Los campos se crean automáticamente al guardar un formulario</div>
                    </div>
                  )
                }}
              />
            ) : (
              <Table
                className="module-table"
                columns={fieldColumnsUnused}
                dataSource={fieldsUnused}
                rowKey="id"
                pagination={false}
                size="middle"
                locale={{
                  emptyText: (
                    <div style={{ textAlign: 'center', padding: '32px 0' }} data-testid="text-empty-fields-unused">
                      <Empty description="No hay campos sin utilizar" />
                    </div>
                  )
                }}
              />
            )}
          </div>
        </div>
      </div>

      <Modal
        title={editingTag ? 'Editar etiqueta' : 'Nueva etiqueta'}
        open={tagModal}
        onOk={handleSaveTag}
        onCancel={resetTagForm}
        okText="Guardar"
        cancelText="Cancelar"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong style={{ display: 'block', marginBottom: 4 }}>Nombre</Text>
            <Input
              data-testid="input-tag-name"
              value={tagName}
              onChange={e => setTagName(e.target.value)}
              placeholder="Nombre de la etiqueta"
            />
          </div>
          <div>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>Color</Text>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {PREDEFINED_COLORS.map(c => (
                <div
                  key={c}
                  data-testid={`color-option-${c}`}
                  onClick={() => setTagColor(c)}
                  style={{
                    width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer',
                    border: tagColor === c ? '3px solid #333' : '2px solid transparent',
                    transition: 'border 0.2s'
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        title={<span><ExclamationCircleOutlined style={{ color: '#faad14', marginRight: 8 }} />Eliminar etiqueta</span>}
        open={deleteTagModal.open}
        onOk={handleDeleteTag}
        onCancel={() => setDeleteTagModal({ open: false, tag: null })}
        okText="Eliminar"
        okButtonProps={{ danger: true }}
        cancelText="Cancelar"
      >
        <p>¿Estás seguro que deseas eliminar la etiqueta <strong>{deleteTagModal.tag?.name}</strong>?</p>
      </Modal>

      <Modal
        title={<span><ExclamationCircleOutlined style={{ color: '#faad14', marginRight: 8 }} />Eliminar formulario</span>}
        open={deleteTemplateModal.open}
        onOk={handleDeleteTemplate}
        onCancel={() => setDeleteTemplateModal({ open: false, template: null })}
        okText="Eliminar"
        okButtonProps={{ danger: true }}
        cancelText="Cancelar"
      >
        <p>¿Estás seguro que deseas eliminar el formulario <strong>{deleteTemplateModal.template?.name}</strong>?</p>
      </Modal>

      <Modal
        open={deactivateModalOpen}
        onCancel={() => setDeactivateModalOpen(false)}
        closable={true}
        footer={null}
        width={480}
      >
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <div style={{ 
            width: 40, height: 40, borderRadius: '50%', background: '#FFF7E6', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <ExclamationCircleOutlined style={{ fontSize: 20, color: '#FA8C16' }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#262626' }}>
              Desactivar módulo
            </div>
            <div style={{ color: '#595959', fontSize: 14, marginBottom: 16 }}>
              ¿Estás seguro que deseas desactivar <strong>{module?.moduleName}</strong>?
            </div>
            <div style={{ color: '#595959', fontSize: 13, marginBottom: 8 }}>
              Al desactivar este módulo:
            </div>
            <ul style={{ color: '#595959', fontSize: 13, marginBottom: 20, paddingLeft: 20 }}>
              <li>Los registros existentes se conservan y no se eliminan.</li>
              <li>El módulo dejará de aparecer en la navegación.</li>
              <li>No estará disponible como módulo relacionado en otros módulos.</li>
              <li>Podrás reactivarlo en cualquier momento.</li>
            </ul>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button onClick={() => setDeactivateModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="primary" danger onClick={handleConfirmDeactivate} data-testid="button-confirm-deactivate">
                Desactivar
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        title={<span><ExclamationCircleOutlined style={{ color: '#faad14', marginRight: 8 }} />Límite alcanzado</span>}
        open={limitModal}
        onCancel={() => setLimitModal(false)}
        footer={[
          <Button key="cancel" onClick={() => setLimitModal(false)}>Cancelar</Button>,
          <Button key="view" type="primary" onClick={() => setLimitModal(false)}>
            Ver formularios activos
          </Button>,
        ]}
        data-testid="modal-template-limit"
      >
        <p>Este módulo ya tiene {MAX_ACTIVE_TEMPLATES} formularios activos. Desactiva un formulario existente para crear o activar una nueva.</p>
        <p style={{ color: '#8c8c8c', fontSize: 13 }}>Los formularios inactivos no cuentan para el límite.</p>
      </Modal>

      <Modal
        title="Renombrar módulo"
        open={renameModal}
        onOk={handleRename}
        onCancel={() => setRenameModal(false)}
        okText="Guardar"
        okButtonProps={{ disabled: renameModuleName.trim().length < 2 || renameModuleName.trim().length > 50 }}
        cancelText="Cancelar"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong style={{ display: 'block', marginBottom: 4 }}>Nombre en plural</Text>
            <Input
              data-testid="input-rename-module"
              value={renameModuleName}
              onChange={e => setRenameModuleName(e.target.value)}
              placeholder="Nombre en plural"
              maxLength={50}
              status={renameModuleName.trim().length > 0 && renameModuleName.trim().length < 2 ? 'error' : undefined}
            />
            <Text style={{ color: '#8c8c8c', fontSize: 12, marginTop: 2, display: 'block' }}>
              {renameModuleName.trim().length}/50 caracteres (mín. 2)
            </Text>
          </div>
          <div>
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1 }}>
                <Text strong style={{ display: 'block', marginBottom: 4 }}>Nombre en singular</Text>
                <Input
                  data-testid="input-rename-record"
                  value={renameRecordName}
                  onChange={e => setRenameRecordName(e.target.value)}
                  placeholder="Nombre en singular"
                  maxLength={50}
                />
              </div>
              <div>
                <Text strong style={{ display: 'block', marginBottom: 4 }}>Ícono</Text>
                <Select
                data-testid="input-rename-icon"
                value={renameIcon || undefined}
                onChange={(val) => setRenameIcon(val)}
                placeholder="Ícono"
                style={{ width: 80 }}
                popupMatchSelectWidth={false}
                optionLabelProp="label"
              >
                {MODULE_ICON_OPTIONS.map(icon => (
                  <Select.Option key={icon} value={icon} label={<span style={{ fontSize: 18 }}>{icon}</span>}>
                    <div style={{
                      padding: '6px 12px',
                      fontSize: 22,
                      textAlign: 'center',
                    }}>
                      {icon}
                    </div>
                  </Select.Option>
                ))}
              </Select>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        title={<span><ExclamationCircleOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />Eliminar módulo</span>}
        open={deleteModuleModal}
        onOk={handleDeleteModule}
        onCancel={() => setDeleteModuleModal(false)}
        okText="Eliminar"
        okButtonProps={{ danger: true }}
        cancelText="Cancelar"
      >
        <p>¿Estás seguro que deseas eliminar el módulo <strong>{module?.moduleName}</strong>? Se eliminarán todos los formularios, registros, etiquetas y permisos asociados. Esta acción no se puede deshacer.</p>
        {module?.status !== 'INACTIVE' && (
          <p style={{ color: '#faad14' }}>El módulo debe estar inactivo para poder eliminarlo. Desactívalo primero.</p>
        )}
      </Modal>

      <Modal
        title={
          usageModal.field ? (
            <div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>Uso del campo</div>
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Text style={{ fontWeight: 500 }}>{usageModal.field.label}</Text>
                <Tag style={{ borderRadius: 4, fontSize: 11 }}>{FIELD_TYPE_LABELS[usageModal.field.type] || usageModal.field.type}</Tag>
                {(() => { const st = getFieldStatus(usageModal.field!); return <Badge status={st.badgeStatus} text={st.label} />; })()}
              </div>
            </div>
          ) : 'Uso del campo'
        }
        open={usageModal.open}
        onCancel={() => setUsageModal({ open: false, field: null, details: null })}
        footer={<Button data-testid="button-close-usage-modal" onClick={() => setUsageModal({ open: false, field: null, details: null })}>Cerrar</Button>}
        width={560}
      >
        {usageModal.field && usageModal.details && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 8 }}>
            <div>
              <Text strong style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Formularios que lo usan ({usageModal.details.templates.length})</Text>
              {usageModal.details.templates.length === 0 ? (
                <Text style={{ color: '#98A2B3', fontSize: 13 }}>No se usa en ningún formulario</Text>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {usageModal.details.templates.map(t => (
                    <div key={t.id} style={{ padding: '8px 12px', background: '#f9fafb', borderRadius: 6, fontSize: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{t.name}</span>
                      <Button
                        data-testid={`button-open-template-${t.id}`}
                        type="link"
                        size="small"
                        onClick={() => {
                          setUsageModal({ open: false, field: null, details: null });
                          navigate(`/usuarios/modulos-personalizados/${moduleId}/plantillas/${t.id}`);
                        }}
                      >
                        Abrir formulario
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {(usageModal.details.templates.length === 0) && (
              <div style={{ textAlign: 'center', padding: '16px 0', color: '#98A2B3' }}>
                Este campo no se usa en ningún lugar.
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        title={<span><ExclamationCircleOutlined style={{ color: '#faad14', marginRight: 8 }} />Eliminar campo</span>}
        open={deleteFieldModal.open}
        onOk={handleDeleteField}
        onCancel={() => setDeleteFieldModal({ open: false, field: null })}
        okText="Eliminar"
        okButtonProps={{ danger: true }}
        cancelText="Cancelar"
      >
        <p>Eliminarás este campo del módulo. No afecta reportes ya generados.</p>
        <p>¿Estás seguro que deseas eliminar el campo <strong>{deleteFieldModal.field?.label}</strong>?</p>
      </Modal>


      <Modal
        title="Editar campo"
        open={editFieldModal.open}
        onOk={handleSaveEditField}
        onCancel={() => setEditFieldModal({ open: false, field: null })}
        okText="Guardar"
        cancelText="Cancelar"
      >
        {editFieldModal.field && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <Text strong style={{ display: 'block', marginBottom: 4 }}>Nombre del campo</Text>
              <Input
                data-testid="input-edit-field-label"
                value={editFieldLabel}
                onChange={e => setEditFieldLabel(e.target.value)}
              />
            </div>
            <div>
              <Text strong style={{ display: 'block', marginBottom: 4 }}>Tipo</Text>
              <Tag style={{ borderRadius: 4 }}>{FIELD_TYPE_LABELS[editFieldModal.field.type] || editFieldModal.field.type}</Tag>
              {(editFieldModal.field.usage?.templates || 0) > 0 && (
                <Text style={{ color: '#98A2B3', fontSize: 12, marginLeft: 8 }}>No se puede cambiar el tipo mientras esté en uso</Text>
              )}
            </div>
            <div>
              <Text strong style={{ display: 'block', marginBottom: 4 }}>Texto de ayuda</Text>
              <Input
                data-testid="input-edit-field-help"
                value={editFieldSettings.helpText || ''}
                onChange={e => setEditFieldSettings({ ...editFieldSettings, helpText: e.target.value })}
                placeholder="Texto de ayuda para el usuario"
              />
            </div>
            <div>
              <Text strong style={{ display: 'block', marginBottom: 4 }}>Placeholder</Text>
              <Input
                data-testid="input-edit-field-placeholder"
                value={editFieldSettings.placeholder || ''}
                onChange={e => setEditFieldSettings({ ...editFieldSettings, placeholder: e.target.value })}
                placeholder="Texto placeholder"
              />
            </div>
            {['select', 'multiselect', 'radio'].includes(editFieldModal.field.type) && (
              <div>
                <Text strong style={{ display: 'block', marginBottom: 4 }}>Opciones (una por línea)</Text>
                <Input.TextArea
                  data-testid="input-edit-field-options"
                  value={(editFieldSettings.options || []).join('\n')}
                  onChange={e => setEditFieldSettings({ ...editFieldSettings, options: e.target.value.split('\n').filter(Boolean) })}
                  rows={4}
                  placeholder="Opción 1&#10;Opción 2&#10;Opción 3"
                />
              </div>
            )}
            {['currency', 'measure', 'distance'].includes(editFieldModal.field.type) && (
              <div>
                <Text strong style={{ display: 'block', marginBottom: 4 }}>Unidad</Text>
                <Input
                  data-testid="input-edit-field-unit"
                  value={editFieldSettings.unit || ''}
                  onChange={e => setEditFieldSettings({ ...editFieldSettings, unit: e.target.value })}
                  placeholder="ej: km, USD, kg"
                />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CustomModuleDetail;
