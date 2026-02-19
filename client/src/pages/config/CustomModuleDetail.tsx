import React, { useState, useEffect } from 'react';
import {
  Table, Badge, Button, Typography, Input, Modal, message, Dropdown, Empty, Tag, Space, Switch, Select, Tabs
} from 'antd';
import {
  EditOutlined, DeleteOutlined, PlusOutlined, MoreOutlined, ArrowLeftOutlined, ExclamationCircleOutlined,
  StopOutlined, CheckCircleOutlined, UnorderedListOutlined, InfoCircleOutlined, SettingOutlined, TagOutlined,
  EyeOutlined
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
    fieldDefinitions, fetchFieldDefinitions, updateFieldDefinition, deleteFieldDefinition, getFieldUsageDetails,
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

  const handleViewUsage = async (field: ModuleFieldDefinitionData) => {
    try {
      const details = await getFieldUsageDetails(field.id);
      setUsageModal({ open: true, field, details });
    } catch {
      message.error('Error al obtener el uso del campo');
    }
  };

  const handleToggleField = async (field: ModuleFieldDefinitionData) => {
    if (!moduleId) return;
    try {
      await updateFieldDefinition(field.id, { isActive: !field.isActive }, moduleId);
      await fetchFieldDefinitions(moduleId);
      message.success(field.isActive ? 'Campo desactivado' : 'Campo activado');
    } catch {
      message.error('Error al cambiar el estado del campo');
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

  const fieldColumns = [
    {
      title: 'Nombre del campo',
      dataIndex: 'label',
      key: 'label',
      render: (label: string, record: ModuleFieldDefinitionData) => (
        <Text style={{ fontWeight: 500, color: record.isActive ? '#1D2939' : '#98A2B3' }}>{label}</Text>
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
      title: 'Existe en el módulo',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 150,
      render: (isActive: boolean) => (
        <Badge status={isActive ? 'success' : 'default'} text={isActive ? 'Sí' : 'No'} />
      ),
    },
    {
      title: 'Usado en formularios',
      key: 'usedInForms',
      width: 170,
      render: (_: any, record: ModuleFieldDefinitionData) => {
        const count = record.usage?.templates || 0;
        return <Badge status={count > 0 ? 'success' : 'default'} text={count > 0 ? `Sí (${count})` : 'No'} />;
      },
    },
    {
      title: 'Uso',
      key: 'usage',
      width: 200,
      render: (_: any, record: ModuleFieldDefinitionData) => {
        const u = record.usage || { templates: 0, reportTemplates: 0, relations: 0 };
        return (
          <Space size={4}>
            <Tag>{`Plantillas (${u.templates})`}</Tag>
            {u.reportTemplates > 0 && <Tag>{`Reportes (${u.reportTemplates})`}</Tag>}
            {u.relations > 0 && <Tag>{`Relaciones (${u.relations})`}</Tag>}
          </Space>
        );
      },
    },
    {
      title: '',
      key: 'actions',
      width: 60,
      render: (_: any, record: ModuleFieldDefinitionData) => {
        const totalUsage = (record.usage?.templates || 0) + (record.usage?.reportTemplates || 0) + (record.usage?.relations || 0);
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
                {
                  key: 'toggle',
                  label: record.isActive ? 'Desactivar' : 'Activar',
                  icon: record.isActive ? <StopOutlined /> : <CheckCircleOutlined />,
                  onClick: () => handleToggleField(record),
                },
                { type: 'divider' as const },
                {
                  key: 'delete',
                  label: 'Eliminar',
                  icon: <DeleteOutlined />,
                  danger: true,
                  disabled: totalUsage > 0,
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
              key: 'etiquetas',
              label: 'Etiquetas',
              children: (
                <div style={sectionCardStyle}>
                  <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Etiquetas</Text>
                    <Button
                      data-testid="button-new-tag"
                      type="primary"
                      icon={<PlusOutlined />}
                      size="small"
                      onClick={() => { resetTagForm(); setTagModal(true); }}
                      style={{ background: '#2f54eb', borderColor: '#2f54eb' }}
                    >
                      Nueva etiqueta
                    </Button>
                  </div>
                  <div style={{ padding: '0 24px 24px' }}>
                    {moduleTags.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '32px 0' }} data-testid="text-empty-tags">
                        <img src="/images/empty-tags.svg" alt="" style={{ width: 54, height: 58, marginBottom: 16 }} />
                        <div style={{ fontWeight: 600, fontSize: 15, color: '#1D2939', marginBottom: 4 }}>No hay etiquetas creadas</div>
                        <div style={{ color: '#98A2B3', fontSize: 14 }}>Al agregar una etiqueta podrás consultarla en esta sección</div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {moduleTags.map(tag => (
                          <div
                            key={tag.id}
                            data-testid={`tag-item-${tag.id}`}
                            style={{
                              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                              padding: '8px 12px', border: '1px solid #f0f0f0', borderRadius: 6
                            }}
                          >
                            <Space>
                              <div style={{ width: 12, height: 12, borderRadius: '50%', background: tag.color || '#1867FF' }} />
                              <Text style={{ color: tag.isActive ? '#3F3F3F' : '#bfbfbf' }}>{tag.name}</Text>
                              {!tag.isActive && <Tag color="default">Inactiva</Tag>}
                            </Space>
                            <Dropdown
                              menu={{
                                items: [
                                  { key: 'edit', label: 'Editar', icon: <EditOutlined />, onClick: () => openEditTag(tag) },
                                  {
                                    key: 'toggle',
                                    label: tag.isActive ? 'Desactivar' : 'Activar',
                                    icon: tag.isActive ? <StopOutlined /> : <CheckCircleOutlined />,
                                    onClick: () => handleToggleTag(tag)
                                  },
                                  { type: 'divider' as const },
                                  {
                                    key: 'delete', label: 'Eliminar', icon: <DeleteOutlined />, danger: true,
                                    onClick: () => setDeleteTagModal({ open: true, tag })
                                  },
                                ]
                              }}
                              trigger={['click']}
                            >
                              <div data-testid={`button-tag-actions-${tag.id}`} style={{ cursor: 'pointer' }}>
                                <MoreOutlined />
                              </div>
                            </Dropdown>
                          </div>
                        ))}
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
                  </div>
                  <div style={{ padding: '0 24px 24px' }}>
                    <Table
                      className="module-table"
                      columns={fieldColumns}
                      dataSource={moduleFields}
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
        title="Uso del campo"
        open={usageModal.open}
        onCancel={() => setUsageModal({ open: false, field: null, details: null })}
        footer={<Button onClick={() => setUsageModal({ open: false, field: null, details: null })}>Cerrar</Button>}
        width={500}
      >
        {usageModal.field && usageModal.details && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <Text strong style={{ display: 'block', marginBottom: 4 }}>Campo: {usageModal.field.label}</Text>
              <Tag style={{ borderRadius: 4 }}>{FIELD_TYPE_LABELS[usageModal.field.type] || usageModal.field.type}</Tag>
            </div>
            <div>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>Plantillas que lo usan ({usageModal.details.templates.length})</Text>
              {usageModal.details.templates.length === 0 ? (
                <Text style={{ color: '#98A2B3', fontSize: 13 }}>No se usa en ninguna plantilla</Text>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {usageModal.details.templates.map(t => (
                    <div key={t.id} style={{ padding: '6px 12px', background: '#f9fafb', borderRadius: 6, fontSize: 13 }}>
                      {t.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
            {usageModal.details.reportTemplates.length > 0 && (
              <div>
                <Text strong style={{ display: 'block', marginBottom: 8 }}>Plantillas de reportes ({usageModal.details.reportTemplates.length})</Text>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {usageModal.details.reportTemplates.map((r, i) => (
                    <div key={i} style={{ padding: '6px 12px', background: '#f9fafb', borderRadius: 6, fontSize: 13, display: 'flex', justifyContent: 'space-between' }}>
                      <span>{r.name}</span>
                      <Tag style={{ fontSize: 11 }}>{r.usageType}</Tag>
                    </div>
                  ))}
                </div>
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
        <p>¿Estás seguro que deseas eliminar el campo <strong>{deleteFieldModal.field?.label}</strong>? Esta acción no se puede deshacer.</p>
      </Modal>
    </div>
  );
};

export default CustomModuleDetail;
