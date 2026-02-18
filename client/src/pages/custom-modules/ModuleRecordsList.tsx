import React, { useState, useEffect } from 'react';
import { Table, Input, Tag, Dropdown, Modal, message, Typography, Empty } from 'antd';
import { SearchOutlined, PlusOutlined, MoreOutlined, EyeOutlined, EditOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useCustomModulesStore, ModuleRecordData } from '../../lib/customModulesStore';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

const { Text } = Typography;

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

  const [searchText, setSearchText] = useState('');
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; record: ModuleRecordData | null }>({ open: false, record: null });

  const module = modules.find(m => m.id === moduleId);
  const moduleRecords = moduleId ? (records[moduleId] || []) : [];
  const moduleTemplates = moduleId ? (templates[moduleId] || []) : [];
  const moduleTags = moduleId ? (tags[moduleId] || []) : [];

  useEffect(() => {
    if (!modules.length) fetchModules();
    if (moduleId) {
      fetchRecords(moduleId);
      fetchTemplates(moduleId);
      fetchTags(moduleId);
    }
  }, [moduleId]);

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

  const filteredRecords = moduleRecords.filter(record => {
    if (!searchText) return true;
    const search = searchText.toLowerCase();
    const templateName = getTemplateName(record.templateId).toLowerCase();
    const valuesStr = Object.values(record.values || {}).join(' ').toLowerCase();
    const idStr = record.id.substring(0, 8).toLowerCase();
    const createdBy = (record.createdBy || '').toLowerCase();
    return templateName.includes(search) || valuesStr.includes(search) || idStr.includes(search) || createdBy.includes(search);
  });

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 120,
      render: (id: string) => (
        <Text style={{ fontFamily: 'monospace', fontSize: 13 }} data-testid={`text-record-id-${id}`}>
          {id.substring(0, 8)}
        </Text>
      ),
    },
    {
      title: 'Plantilla',
      dataIndex: 'templateId',
      key: 'templateId',
      width: 180,
      render: (templateId: string) => (
        <Text>{getTemplateName(templateId)}</Text>
      ),
    },
    {
      title: 'Etiquetas',
      dataIndex: 'tags',
      key: 'tags',
      width: 250,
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
        </div>
      ),
    },
    {
      title: 'Creado por',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 180,
      render: (text: string) => (
        <Text style={{ color: '#3F3F3F', fontSize: 13 }}>{text}</Text>
      ),
    },
    {
      title: 'Fecha de creación',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      sorter: (a: ModuleRecordData, b: ModuleRecordData) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      render: (date: string) => (
        <Text style={{ color: '#8c8c8c', fontSize: 13 }}>
          {new Date(date).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}
        </Text>
      ),
    },
    {
      title: 'Acciones',
      key: 'actions',
      width: 80,
      render: (_: any, record: ModuleRecordData) => (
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
                onClick: () => setDeleteModal({ open: true, record }),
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
          searchBar={
            <Input
              placeholder="Buscar registros"
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
              style={{ width: 250 }}
              onChange={e => setSearchText(e.target.value)}
              data-testid="input-search-records"
            />
          }
          primaryAction={{
            label: `Crear ${module?.recordName || 'registro'}`,
            onClick: () => navigate(`/modulos/${moduleId}/registros/nuevo`),
            icon: <PlusOutlined />,
          }}
        />
      </div>

      <div style={{ padding: '0 24px 24px 24px' }}>
        <ModulePanel padding={0}>
          {filteredRecords.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center' }}>
              <Empty
                description={
                  <Text style={{ color: '#8c8c8c' }}>
                    Aún no hay registros en este módulo
                  </Text>
                }
                data-testid="empty-records"
              />
            </div>
          ) : (
            <Table
              className="module-table"
              columns={columns}
              dataSource={filteredRecords}
              rowKey="id"
              pagination={false}
              onRow={(record) => ({
                onClick: () => navigate(`/modulos/${moduleId}/registros/${record.id}`),
                style: { cursor: 'pointer' },
              })}
              data-testid="table-records"
            />
          )}
        </ModulePanel>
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
