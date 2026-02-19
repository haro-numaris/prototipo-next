import React, { useState, useEffect, useMemo } from 'react';
import {
  Table, Badge, Button, Typography, Input, Modal, message, Dropdown, Empty, Tag, Space, Switch, Select, Tabs, Tooltip, Form
} from 'antd';
import {
  EditOutlined, DeleteOutlined, PlusOutlined, MoreOutlined, ArrowLeftOutlined, ExclamationCircleOutlined,
  StopOutlined, CheckCircleOutlined, UnorderedListOutlined, InfoCircleOutlined, SettingOutlined, TagOutlined,
  EyeOutlined, SearchOutlined, FilterOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useCustomModulesStore, TagDefinitionData, ModuleTemplateData, ModuleFieldDefinitionData, FieldUsageDetails } from '../../lib/customModulesStore';
import { CustomPagination } from '../../components/common/CustomPagination';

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
    templates, fetchTemplates, deleteTemplate,
    updateModule, deactivateModule, activateModule, deleteModule,
    fieldDefinitions, fetchFieldDefinitions, updateFieldDefinition, deleteFieldDefinition, bulkDeleteUnusedFields, getFieldUsageDetails,
  } = useCustomModulesStore();

  const module = modules.find(m => m.id === moduleId);
  const moduleTags = moduleId ? tags[moduleId] || [] : [];
  const moduleTemplates = moduleId ? templates[moduleId] || [] : [];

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
  const [activeTab, setActiveTab] = useState('plantillas');
  const [usageModal, setUsageModal] = useState<{ open: boolean; field: ModuleFieldDefinitionData | null; details: FieldUsageDetails | null }>({ open: false, field: null, details: null });
  const [deleteFieldModal, setDeleteFieldModal] = useState<{ open: boolean; field: ModuleFieldDefinitionData | null }>({ open: false, field: null });
  const [fieldSearch, setFieldSearch] = useState('');
  const [fieldTypeFilter, setFieldTypeFilter] = useState<string | null>(null);
  const [fieldStatusFilter, setFieldStatusFilter] = useState<string | null>(null);
  const [bulkDeleteModal, setBulkDeleteModal] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [editFieldModal, setEditFieldModal] = useState<{ open: boolean; field: ModuleFieldDefinitionData | null }>({ open: false, field: null });
  const [editFieldLabel, setEditFieldLabel] = useState('');
  const [editFieldSettings, setEditFieldSettings] = useState<any>({});

  useEffect(() => {
    if (!modules.length) fetchModules();
    if (moduleId) {
      fetchTags(moduleId);
      fetchTemplates(moduleId);
      fetchFieldDefinitions(moduleId);
    }
  }, [moduleId, fetchModules, fetchTags, fetchTemplates, fetchFieldDefinitions, modules.length]);

  const moduleFields = moduleId ? fieldDefinitions[moduleId] || [] : [];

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
      message.success('Plantilla eliminada');
    } catch {
      message.error('Error al eliminar la plantilla');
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
    if (!moduleId || !renameModuleName.trim()) return;
    try {
      await updateModule(moduleId, {
        icon: renameIcon,
        moduleName: renameModuleName,
        recordName: renameRecordName,
      });
      message.success('Módulo actualizado');
      setRenameModal(false);
    } catch {
      message.error('Error al actualizar el módulo');
    }
  };

  const handleToggleModule = async () => {
    if (!moduleId || !module) return;
    try {
      if (module.status === 'INACTIVE') {
        await activateModule(moduleId);
        message.success('Módulo activado');
      } else {
        await deactivateModule(moduleId);
        message.success('Módulo desactivado');
      }
    } catch {
      message.error('Error al cambiar el estado del módulo');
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

  const paginatedTemplates = moduleTemplates.slice((templatePage - 1) * 10, templatePage * 10);

  const FIELD_TYPE_LABELS: Record<string, string> = {
    text: 'Texto', textarea: 'Área de texto', number: 'Número', date: 'Fecha', datetime: 'Fecha y hora',
    checkbox: 'Casilla', select: 'Selección', radio: 'Radio', multiselect: 'Multiselección',
    email: 'Email', phone: 'Teléfono', url: 'URL', currency: 'Moneda', measure: 'Medida',
    distance: 'Distancia', percentage: 'Porcentaje',
  };

  const getFieldStatus = (field: ModuleFieldDefinitionData): { label: string; color: string; badgeStatus: 'success' | 'processing' | 'default' } => {
    if (field.isSystem) return { label: 'Sistema', color: '#8c8c8c', badgeStatus: 'default' };
    const totalUsage = (field.usage?.templates || 0) + (field.usage?.reportTemplates || 0) + (field.usage?.relations || 0);
    if (totalUsage > 0) return { label: 'En uso', color: '#52c41a', badgeStatus: 'success' };
    return { label: 'No usado', color: '#faad14', badgeStatus: 'processing' };
  };

  const filteredFields = useMemo(() => {
    let fields = moduleFields;
    if (fieldSearch) {
      const q = fieldSearch.toLowerCase();
      fields = fields.filter(f => f.label.toLowerCase().includes(q) || f.key.toLowerCase().includes(q));
    }
    if (fieldTypeFilter) {
      fields = fields.filter(f => f.type === fieldTypeFilter);
    }
    if (fieldStatusFilter) {
      fields = fields.filter(f => {
        const status = getFieldStatus(f);
        return status.label === fieldStatusFilter;
      });
    }
    return fields;
  }, [moduleFields, fieldSearch, fieldTypeFilter, fieldStatusFilter]);

  const unusedFields = useMemo(() => {
    return moduleFields.filter(f => {
      if (f.isSystem) return false;
      const u = f.usage || { templates: 0, reportTemplates: 0, relations: 0 };
      return u.templates === 0 && u.reportTemplates === 0 && u.relations === 0;
    });
  }, [moduleFields]);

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

  const handleBulkDeleteUnused = async () => {
    if (!moduleId) return;
    setBulkDeleting(true);
    try {
      const result = await bulkDeleteUnusedFields(moduleId);
      message.success(`Se eliminaron ${result.deletedCount} campos no usados`);
      setBulkDeleteModal(false);
    } catch {
      message.error('Error al eliminar los campos');
    }
    setBulkDeleting(false);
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

  const fieldColumns = [
    {
      title: 'Nombre del campo',
      dataIndex: 'label',
      key: 'label',
      render: (label: string, record: ModuleFieldDefinitionData) => (
        <Text data-testid={`text-field-name-${record.id}`} style={{ fontWeight: 500, color: '#1D2939' }}>{label}</Text>
      ),
    },
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
      width: 140,
      render: (type: string) => (
        <Tag style={{ borderRadius: 4, fontSize: 12, margin: 0 }}>{FIELD_TYPE_LABELS[type] || type}</Tag>
      ),
    },
    {
      title: 'Estado',
      key: 'status',
      width: 120,
      render: (_: any, record: ModuleFieldDefinitionData) => {
        const status = getFieldStatus(record);
        return <Badge status={status.badgeStatus} text={status.label} />;
      },
    },
    {
      title: 'Plantillas',
      key: 'templates',
      width: 100,
      render: (_: any, record: ModuleFieldDefinitionData) => {
        const count = record.usage?.templates || 0;
        return count > 0 ? (
          <a data-testid={`link-field-templates-${record.id}`} onClick={() => handleViewUsage(record)} style={{ color: '#1867FF' }}>{count}</a>
        ) : (
          <Text style={{ color: '#98A2B3' }}>0</Text>
        );
      },
    },
    {
      title: 'Reportes',
      key: 'reportTemplates',
      width: 100,
      render: (_: any, record: ModuleFieldDefinitionData) => {
        const count = record.usage?.reportTemplates || 0;
        return count > 0 ? (
          <a data-testid={`link-field-reports-${record.id}`} onClick={() => handleViewUsage(record)} style={{ color: '#1867FF' }}>{count}</a>
        ) : (
          <Text style={{ color: '#98A2B3' }}>0</Text>
        );
      },
    },
    {
      title: 'Relaciones',
      key: 'relations',
      width: 100,
      render: (_: any, record: ModuleFieldDefinitionData) => {
        const count = record.usage?.relations || 0;
        return count > 0 ? (
          <a data-testid={`link-field-relations-${record.id}`} onClick={() => handleViewUsage(record)} style={{ color: '#1867FF' }}>{count}</a>
        ) : (
          <Text style={{ color: '#98A2B3' }}>0</Text>
        );
      },
    },
    {
      title: '',
      key: 'actions',
      width: 50,
      render: (_: any, record: ModuleFieldDefinitionData) => {
        const totalUsage = (record.usage?.templates || 0) + (record.usage?.reportTemplates || 0) + (record.usage?.relations || 0);
        const canDelete = !record.isSystem && totalUsage === 0;
        const canEdit = !record.isSystem;
        return (
          <Dropdown
            menu={{
              items: [
                {
                  key: 'view',
                  label: 'Ver uso',
                  icon: <EyeOutlined />,
                  onClick: () => handleViewUsage(record),
                },
                ...(canEdit ? [{
                  key: 'edit',
                  label: 'Editar campo',
                  icon: <EditOutlined />,
                  onClick: () => openEditField(record),
                }] : []),
                { type: 'divider' as const },
                {
                  key: 'delete',
                  label: canDelete ? 'Eliminar' : (
                    <Tooltip title="No puedes eliminar un campo en uso. Primero quítalo de las plantillas y reportes.">
                      <span>Eliminar</span>
                    </Tooltip>
                  ),
                  icon: <DeleteOutlined />,
                  danger: true,
                  disabled: !canDelete,
                  onClick: canDelete ? () => setDeleteFieldModal({ open: true, field: record }) : undefined,
                },
              ],
            }}
            trigger={['click']}
          >
            <div style={{ cursor: 'pointer' }} data-testid={`button-field-actions-${record.id}`}>
              <MoreOutlined />
            </div>
          </Dropdown>
        );
      },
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
      width: 120,
      render: (active: boolean) => (
        <Badge status={active ? 'success' : 'default'} text={active ? 'Activa' : 'Inactiva'} />
      ),
    },
    {
      title: 'Creado por',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 150,
      render: (text: string) => <span style={{ color: '#3F3F3F', fontSize: 13 }}>{text || '-'}</span>,
    },
    {
      title: 'Fecha creación',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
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
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minWidth: 160 }}>
                      <span>{module.status === 'INACTIVE' ? 'Activar módulo' : 'Desactivar módulo'}</span>
                      <Switch
                        size="small"
                        checked={module.status !== 'INACTIVE'}
                        onChange={(e) => { e; handleToggleModule(); }}
                      />
                    </div>
                  ),
                },
                { type: 'divider' as const },
                {
                  key: 'delete',
                  label: 'Eliminar módulo',
                  icon: <DeleteOutlined />,
                  danger: true,
                  disabled: module.status !== 'INACTIVE',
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
        <div style={sectionCardStyle}>
          <div style={{ padding: '20px 24px' }}>
            <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Información general</Text>
          </div>
          <div style={{ padding: '0 24px 24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px 24px', marginBottom: 16 }}>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre del módulo</Text>
                <Text data-testid="text-module-name" style={{ fontWeight: 500 }}>{module.moduleName}</Text>
              </div>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre del registro</Text>
                <Text data-testid="text-record-name" style={{ fontWeight: 500 }}>{module.recordName || 'Registro'}</Text>
              </div>
              <div>
                <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Estado</Text>
                <div data-testid="text-status">
                  <Badge status={module.active ? 'success' : 'default'} text={module.active ? 'Activo' : 'Inactivo'} />
                </div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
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

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          data-testid="tabs-module-detail"
          items={[
            {
              key: 'plantillas',
              label: 'Plantillas',
              children: (
                <div style={sectionCardStyle}>
                  <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Plantillas</Text>
                    <Button
                      data-testid="button-new-template"
                      type="primary"
                      icon={<PlusOutlined />}
                      size="small"
                      onClick={() => navigate(`/usuarios/modulos-personalizados/${moduleId}/plantillas/new`)}
                      style={{ background: '#2f54eb', borderColor: '#2f54eb' }}
                    >
                      Nueva plantilla
                    </Button>
                  </div>
                  <div style={{ padding: '0 24px 24px' }}>
                    <Table
                      className="module-table"
                      columns={templateColumns}
                      dataSource={paginatedTemplates}
                      rowKey="id"
                      pagination={false}
                      size="middle"
                      locale={{ emptyText: <Empty description="Aún no hay plantillas" data-testid="text-empty-templates" /> }}
                      onRow={(record) => ({
                        onClick: () => navigate(`/usuarios/modulos-personalizados/${moduleId}/plantillas/${record.id}`),
                        style: { cursor: 'pointer' }
                      })}
                    />
                    {moduleTemplates.length > 10 && (
                      <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center' }}>
                        <CustomPagination
                          current={templatePage}
                          pageSize={10}
                          total={moduleTemplates.length}
                          onChange={(page) => setTemplatePage(page)}
                          itemName="Plantillas"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ),
            },
            {
              key: 'campos',
              label: 'Campos',
              children: (
                <div style={sectionCardStyle}>
                  <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Campos del módulo</Text>
                    <Space>
                      <Button
                        data-testid="button-show-unused"
                        size="small"
                        onClick={() => setFieldStatusFilter(fieldStatusFilter === 'No usado' ? null : 'No usado')}
                        type={fieldStatusFilter === 'No usado' ? 'primary' : 'default'}
                        ghost={fieldStatusFilter === 'No usado'}
                      >
                        Mostrar no usados
                      </Button>
                      <Button
                        data-testid="button-bulk-delete-unused"
                        size="small"
                        danger
                        disabled={unusedFields.length === 0}
                        onClick={() => setBulkDeleteModal(true)}
                      >
                        Eliminar no usados ({unusedFields.length})
                      </Button>
                    </Space>
                  </div>
                  <div style={{ padding: '0 24px 12px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Input
                      data-testid="input-field-search"
                      placeholder="Buscar campo…"
                      prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                      value={fieldSearch}
                      onChange={e => setFieldSearch(e.target.value)}
                      allowClear
                      style={{ width: 220 }}
                      size="small"
                    />
                    <Select
                      data-testid="select-field-type"
                      placeholder="Tipo"
                      value={fieldTypeFilter}
                      onChange={v => setFieldTypeFilter(v)}
                      allowClear
                      style={{ width: 150 }}
                      size="small"
                      options={fieldTypeOptions}
                    />
                    <Select
                      data-testid="select-field-status"
                      placeholder="Estado"
                      value={fieldStatusFilter}
                      onChange={v => setFieldStatusFilter(v)}
                      allowClear
                      style={{ width: 140 }}
                      size="small"
                      options={[
                        { label: 'Sistema', value: 'Sistema' },
                        { label: 'En uso', value: 'En uso' },
                        { label: 'No usado', value: 'No usado' },
                      ]}
                    />
                  </div>
                  <div style={{ padding: '0 24px 24px' }}>
                    <Table
                      className="module-table"
                      columns={fieldColumns}
                      dataSource={filteredFields}
                      rowKey="id"
                      pagination={false}
                      size="middle"
                      locale={{
                        emptyText: (
                          <div style={{ textAlign: 'center', padding: '32px 0' }} data-testid="text-empty-fields">
                            <Empty description="No hay campos definidos" />
                            <div style={{ color: '#98A2B3', fontSize: 13, marginTop: 8 }}>Los campos se crean automáticamente al guardar una plantilla</div>
                          </div>
                        )
                      }}
                    />
                  </div>
                </div>
              ),
            },
          ]}
        />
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
        title={<span><ExclamationCircleOutlined style={{ color: '#faad14', marginRight: 8 }} />Eliminar plantilla</span>}
        open={deleteTemplateModal.open}
        onOk={handleDeleteTemplate}
        onCancel={() => setDeleteTemplateModal({ open: false, template: null })}
        okText="Eliminar"
        okButtonProps={{ danger: true }}
        cancelText="Cancelar"
      >
        <p>¿Estás seguro que deseas eliminar la plantilla <strong>{deleteTemplateModal.template?.name}</strong>?</p>
      </Modal>

      <Modal
        title="Renombrar módulo"
        open={renameModal}
        onOk={handleRename}
        onCancel={() => setRenameModal(false)}
        okText="Guardar"
        cancelText="Cancelar"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong style={{ display: 'block', marginBottom: 4 }}>Nombre del módulo</Text>
            <Input
              data-testid="input-rename-module"
              value={renameModuleName}
              onChange={e => setRenameModuleName(e.target.value)}
              placeholder="Nombre del módulo"
            />
          </div>
          <div>
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1 }}>
                <Text strong style={{ display: 'block', marginBottom: 4 }}>Nombre del registro</Text>
                <Input
                  data-testid="input-rename-record"
                  value={renameRecordName}
                  onChange={e => setRenameRecordName(e.target.value)}
                  placeholder="Nombre del registro"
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
        <p>¿Estás seguro que deseas eliminar el módulo <strong>{module?.moduleName}</strong>? Se eliminarán todas las plantillas, registros, etiquetas y permisos asociados. Esta acción no se puede deshacer.</p>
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
              <Text strong style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Plantillas que lo usan ({usageModal.details.templates.length})</Text>
              {usageModal.details.templates.length === 0 ? (
                <Text style={{ color: '#98A2B3', fontSize: 13 }}>No se usa en ninguna plantilla</Text>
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
                        Abrir plantilla
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <Text strong style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Plantillas de reportes ({usageModal.details.reportTemplates.length})</Text>
              {usageModal.details.reportTemplates.length === 0 ? (
                <Text style={{ color: '#98A2B3', fontSize: 13 }}>No se usa en ninguna plantilla de reporte</Text>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {usageModal.details.reportTemplates.map((r, i) => (
                    <div key={i} style={{ padding: '8px 12px', background: '#f9fafb', borderRadius: 6, fontSize: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{r.name}</span>
                      <Tag style={{ fontSize: 11 }}>{r.usageType}</Tag>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {(usageModal.details.templates.length === 0 && usageModal.details.reportTemplates.length === 0) && (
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
        title={<span><ExclamationCircleOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />Eliminar campos no usados</span>}
        open={bulkDeleteModal}
        onOk={handleBulkDeleteUnused}
        onCancel={() => setBulkDeleteModal(false)}
        okText="Eliminar"
        okButtonProps={{ danger: true, loading: bulkDeleting }}
        cancelText="Cancelar"
      >
        <p>Se eliminarán <strong>{unusedFields.length}</strong> campos no usados:</p>
        <div style={{ maxHeight: 200, overflow: 'auto', marginBottom: 12 }}>
          {unusedFields.slice(0, 10).map(f => (
            <div key={f.id} style={{ padding: '4px 0', fontSize: 13, color: '#3F3F3F' }}>• {f.label}</div>
          ))}
          {unusedFields.length > 10 && (
            <div style={{ padding: '4px 0', fontSize: 13, color: '#98A2B3' }}>…y {unusedFields.length - 10} más</div>
          )}
        </div>
        <p style={{ color: '#98A2B3', fontSize: 13 }}>Esta acción no se puede deshacer. No afecta reportes ya generados.</p>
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
