import React, { useState, useEffect } from 'react';
import {
  Table, Badge, Button, Typography, Input, Modal, message, Dropdown, Empty, Tag, Space, Switch, Select
} from 'antd';
import {
  EditOutlined, DeleteOutlined, PlusOutlined, MoreOutlined, ArrowLeftOutlined, ExclamationCircleOutlined,
  StopOutlined, CheckCircleOutlined, UnorderedListOutlined, InfoCircleOutlined, SettingOutlined, TagOutlined
} from '@ant-design/icons';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCustomModulesStore, TagDefinitionData, ModuleTemplateData } from '../../lib/customModulesStore';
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
  } = useCustomModulesStore();

  const module = modules.find(m => m.id === moduleId);
  const moduleTags = moduleId ? tags[moduleId] || [] : [];
  const moduleTemplates = moduleId ? templates[moduleId] || [] : [];

  const [expandedPanels, setExpandedPanels] = useState<string[]>([]);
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

  useEffect(() => {
    if (!modules.length) fetchModules();
    if (moduleId) {
      fetchTags(moduleId);
      fetchTemplates(moduleId);
    }
  }, [moduleId, fetchModules, fetchTags, fetchTemplates, modules.length]);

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

  const allPanelKeys = ['info', 'etiquetas'];
  const allExpanded = expandedPanels.length === allPanelKeys.length;

  const toggleAllPanels = () => {
    if (allExpanded) {
      setExpandedPanels([]);
    } else {
      setExpandedPanels([...allPanelKeys]);
    }
  };

  const togglePanel = (key: string) => {
    setExpandedPanels(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const paginatedTemplates = moduleTemplates.slice((templatePage - 1) * 10, templatePage * 10);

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

  const renderInfoContent = () => (
    <div style={{ padding: 24 }}>
      <div style={{ ...innerCardStyle, marginBottom: 0 }}>
        <div style={sectionHeaderStyle}>
          <InfoCircleOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Datos del módulo</Text>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
          <div>
            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre del módulo</Text>
            <Text data-testid="text-module-name" style={{ fontWeight: 500 }}>{module.moduleName}</Text>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre del registro</Text>
            <Text data-testid="text-record-name" style={{ fontWeight: 500 }}>{module.recordName || 'Registro'}</Text>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Descripción</Text>
            <Text data-testid="text-description" style={{ color: '#3F3F3F' }}>{module.description || '-'}</Text>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Icono</Text>
            <Text data-testid="text-icon">{module.icon || '-'}</Text>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Estado</Text>
            <div data-testid="text-status">
              <Badge status={module.active ? 'success' : 'default'} text={module.active ? 'Activo' : 'Inactivo'} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderEtiquetasContent = () => (
    <div style={{ padding: 24 }}>
      <div style={{ ...innerCardStyle, marginBottom: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={sectionHeaderStyle}>
            <TagOutlined style={{ color: '#8c8c8c' }} />
            <Text strong>Etiquetas del módulo</Text>
          </div>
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

        {moduleTags.length === 0 ? (
          <Empty description="Aún no hay etiquetas" data-testid="text-empty-tags" />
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
  );

  const accordionSections = [
    { key: 'info', label: 'Información del módulo', content: renderInfoContent },
    { key: 'etiquetas', label: 'Etiquetas', content: renderEtiquetasContent },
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
            onClick={() => navigate('/usuarios/modulos-personalizados')}
            style={{ borderRadius: 8 }}
            data-testid="button-back"
          />
          <Title level={4} style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>
            {module.moduleName}
          </Title>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button
            onClick={() => navigate(`/usuarios/modulos-personalizados/${moduleId}/edit`)}
            icon={<EditOutlined />}
            data-testid="button-edit"
          >
            Editar
          </Button>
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
    </div>
  );
};

export default CustomModuleDetail;
