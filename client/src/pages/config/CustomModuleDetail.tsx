import React, { useState, useEffect } from 'react';
import {
  Table, Badge, Button, Typography, Input, Modal, message, Dropdown, Empty, Tag, Space, Switch, Select
} from 'antd';
import {
  EditOutlined, DeleteOutlined, PlusOutlined, MoreOutlined, ArrowLeftOutlined, ExclamationCircleOutlined, StopOutlined, CheckCircleOutlined, UnorderedListOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useCustomModulesStore, TagDefinitionData, ModuleTemplateData } from '../../lib/customModulesStore';
import { ModulePageHeader } from '../../components/common/ModuleComponents';
import { ConfigCard } from '../../components/common/ConfigComponents';
import { CustomPagination } from '../../components/common/CustomPagination';

const { Title, Text } = Typography;

const PREDEFINED_COLORS = ['#1867FF', '#52c41a', '#faad14', '#ff4d4f', '#722ed1', '#13c2c2', '#eb2f96', '#fa8c16', '#2f54eb', '#a0d911'];

const CustomModuleDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id: moduleId } = useParams<{ id: string }>();
  const {
    modules, fetchModules, tags, fetchTags, createTag, updateTag, deleteTag,
    templates, fetchTemplates, deleteTemplate
  } = useCustomModulesStore();

  const module = modules.find(m => m.id === moduleId);
  const moduleTags = moduleId ? tags[moduleId] || [] : [];
  const moduleTemplates = moduleId ? templates[moduleId] || [] : [];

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

  const openEditTag = (tag: TagDefinitionData) => {
    setEditingTag(tag);
    setTagName(tag.name);
    setTagColor(tag.color || PREDEFINED_COLORS[0]);
    setTagModal(true);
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

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title={module.moduleName}
          backAction={() => navigate('/usuarios/modulos-personalizados')}
          primaryAction={{
            label: 'Ver registros',
            onClick: () => navigate(`/modulos/${moduleId}/registros`),
            icon: <UnorderedListOutlined />
          }}
          secondaryAction={{
            label: 'Editar módulo',
            onClick: () => navigate(`/usuarios/modulos-personalizados/${moduleId}/edit`),
            icon: <EditOutlined />
          }}
        />
      </div>

      <div style={{ padding: '0 24px 24px 24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <ConfigCard data-testid="card-module-info">
          <Title level={5} style={{ marginBottom: 16 }}>Información del módulo</Title>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>Nombre del módulo</Text>
              <div data-testid="text-module-name" style={{ fontWeight: 500 }}>{module.moduleName}</div>
            </div>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>Nombre del registro</Text>
              <div data-testid="text-record-name" style={{ fontWeight: 500 }}>{module.recordName || 'Registro'}</div>
            </div>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>Descripción</Text>
              <div data-testid="text-description" style={{ color: '#3F3F3F' }}>{module.description || '-'}</div>
            </div>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>Icono</Text>
              <div data-testid="text-icon">{module.icon || '-'}</div>
            </div>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>Estado</Text>
              <div data-testid="text-status">
                <Badge status={module.active ? 'success' : 'default'} text={module.active ? 'Activo' : 'Inactivo'} />
              </div>
            </div>
          </div>
        </ConfigCard>

        <ConfigCard data-testid="card-tags">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Title level={5} style={{ margin: 0 }}>Etiquetas</Title>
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
        </ConfigCard>

        <ConfigCard data-testid="card-templates">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Title level={5} style={{ margin: 0 }}>Plantillas</Title>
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

          <Table
            className="module-table"
            columns={templateColumns}
            dataSource={paginatedTemplates}
            rowKey="id"
            pagination={false}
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
        </ConfigCard>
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
    </div>
  );
};

export default CustomModuleDetail;
