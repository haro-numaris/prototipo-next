import React, { useState } from 'react';
import { Typography, Button, Tag, Dropdown, Modal, Input, Table, message } from 'antd';
import { PlusOutlined, MoreOutlined, EditOutlined, UnorderedListOutlined, DeleteOutlined, CarOutlined, SearchOutlined } from '@ant-design/icons';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { CustomPagination } from '../../components/common/CustomPagination';

const { Title, Text } = Typography;

interface TagItem {
  id: string;
  name: string;
  color: string;
}

const mockTags: TagItem[] = [
  { id: '1', name: 'Etiqueta 2', color: '#87d068' },
  { id: '2', name: 'Etiqueta 4', color: '#87d068' },
  { id: '3', name: 'Etiqueta 10', color: '#87d068' },
  { id: '4', name: 'Etiqueta 11', color: '#87d068' },
  { id: '5', name: 'Etiqueta 13', color: '#87d068' },
  { id: '6', name: '14 Etiqueta', color: '#f5222d' },
  { id: '7', name: 'Etiqueta 17', color: '#2db7f5' },
  { id: '8', name: 'Etiqueta 20', color: '#2db7f5' },
  { id: '9', name: 'Con licencia', color: '#2db7f5' },
  { id: '10', name: 'Sin responsable', color: '#d9d9d9' },
  { id: '11', name: 'Filtro sucio', color: '#87d068' },
  { id: '12', name: 'Híbrido', color: '#faad14' },
  { id: '13', name: 'KJSD 435', color: '#faad14' },
  { id: '14', name: 'ERTC', color: '#2db7f5' },
  { id: '15', name: 'Permiso al día', color: '#f5222d' },
  { id: '16', name: 'ZXC1', color: '#87d068' },
  { id: '17', name: 'VCVE', color: '#faad14' },
];

const mockAssignedUnits = [
  { id: '1', name: 'Vector 85', description: '-', device: '860896052431285' },
  { id: '2', name: 'Autofin 59', description: '-', device: '863719063925359' },
  { id: '3', name: 'Cagsa 36', description: '-', device: '860896052401536' },
  { id: '4', name: 'TCV-dorito-1001', description: '-', device: '863719068215061' },
  { id: '5', name: 'test', description: '-', device: '-' },
];

const TagsList: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(50);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [viewUnitsModalOpen, setViewUnitsModalOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState<TagItem | null>(null);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#52c41a');
  const [unitSearchText, setUnitSearchText] = useState('');

  const tagColors = ['#52c41a', '#1890ff', '#faad14', '#f5222d', '#722ed1', '#eb2f96', '#13c2c2', '#d9d9d9'];

  const handleMenuClick = (key: string, tag: TagItem) => {
    setSelectedTag(tag);
    if (key === 'edit') {
      setNewTagName(tag.name);
      setNewTagColor(tag.color);
      setEditModalOpen(true);
    } else if (key === 'view') {
      setViewUnitsModalOpen(true);
    } else if (key === 'delete') {
      Modal.confirm({
        title: '¿Eliminar etiqueta?',
        content: `Se eliminará permanentemente "${tag.name}". Esta acción no se puede deshacer.`,
        okText: 'Eliminar',
        okButtonProps: { danger: true },
        cancelText: 'Cancelar',
        onOk: () => message.success('Etiqueta eliminada')
      });
    }
  };

  const handleCreateTag = () => {
    message.success('Etiqueta creada');
    setCreateModalOpen(false);
    setNewTagName('');
  };

  const handleEditTag = () => {
    message.success('Etiqueta actualizada');
    setEditModalOpen(false);
    setNewTagName('');
  };

  const assignedUnitsColumns = [
    {
      title: 'Ícono',
      key: 'icon',
      width: 60,
      render: () => <CarOutlined style={{ fontSize: 16 }} />,
    },
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
    },
    {
      title: 'Descripción',
      dataIndex: 'description',
      key: 'description',
      sorter: true,
    },
    {
      title: 'Dispositivo',
      dataIndex: 'device',
      key: 'device',
      sorter: true,
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: () => (
        <a style={{ color: '#1867FF' }} onClick={() => message.success('Unidad removida')}>
          Remover
        </a>
      ),
    },
  ];

  const paginatedTags = mockTags.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title="Etiquetas" 
          primaryAction={{
            label: 'Crear etiqueta',
            onClick: () => setCreateModalOpen(true),
            icon: <PlusOutlined />
          }}
        />
      </div>
      
      <div style={{ padding: '0 24px 24px 24px', flex: paginatedTags.length > 0 ? 1 : 'none', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
          <Text style={{ color: '#8c8c8c' }}>Etiquetas usadas: <span style={{ fontWeight: 600, color: '#3F3F3F' }}>78</span>/100</Text>
        </div>
        
        <ModulePanel padding={0}>
          <Table
            className="module-table"
            dataSource={paginatedTags}
            rowKey="id"
            pagination={false}
            columns={[
              {
                title: 'Nombre',
                dataIndex: 'name',
                key: 'name',
                render: (name: string, record: TagItem) => (
                  <Tag color={record.color} style={{ borderRadius: 4 }}>
                    {name}
                  </Tag>
                ),
              },
              {
                title: '',
                key: 'actions',
                width: 48,
                align: 'right' as const,
                render: (_: any, record: TagItem) => (
                  <Dropdown
                    menu={{
                      items: [
                        { key: 'edit', label: 'Editar etiqueta', icon: <EditOutlined /> },
                        { key: 'view', label: 'Ver unidades', icon: <UnorderedListOutlined /> },
                        { type: 'divider' },
                        { key: 'delete', label: 'Eliminar etiqueta', icon: <DeleteOutlined />, danger: true },
                      ],
                      onClick: ({ key }) => handleMenuClick(key, record)
                    }}
                    trigger={['click']}
                  >
                    <Button type="text" icon={<MoreOutlined />} data-testid={`button-tag-menu-${record.id}`} />
                  </Dropdown>
                ),
              },
            ]}
          />
        </ModulePanel>
        
        <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
          <CustomPagination
            current={currentPage}
            pageSize={pageSize}
            total={mockTags.length}
            onChange={setCurrentPage}
            itemName="Elementos"
          />
        </div>
      </div>

      <Modal
        title="Crear etiqueta"
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setCreateModalOpen(false)}>Cancelar</Button>,
          <Button key="create" type="primary" onClick={handleCreateTag}>Crear</Button>
        ]}
      >
        <Text style={{ display: 'block', marginBottom: 16, color: '#8c8c8c' }}>
          Las etiquetas creadas serán exclusivas de este módulo. Puedes crear una etiqueta con nombre único. El color se generará aleatoriamente, pero puedes personalizarlo si lo deseas.
        </Text>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
          <Dropdown
            trigger={['click']}
            menu={{
              items: tagColors.map((color) => ({
                key: color,
                label: (
                  <div 
                    style={{ width: 20, height: 20, background: color, borderRadius: 4 }}
                    onClick={() => setNewTagColor(color)}
                  />
                )
              }))
            }}
          >
            <div 
              style={{ 
                width: 32, 
                height: 32, 
                borderRadius: 4, 
                background: newTagColor,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <span style={{ color: 'white', fontSize: 10 }}>▼</span>
            </div>
          </Dropdown>
          <Input 
            placeholder="Coloca el nombre de la etiqueta"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            style={{ flex: 1 }}
          />
        </div>
        <Text style={{ color: '#8c8c8c', fontSize: 12 }}>Etiquetas usadas: 78/100</Text>
      </Modal>

      <Modal
        title="Editar etiqueta"
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setEditModalOpen(false)}>Cancelar</Button>,
          <Button key="save" type="primary" onClick={handleEditTag}>Guardar</Button>
        ]}
      >
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
          <Dropdown
            trigger={['click']}
            menu={{
              items: tagColors.map((color) => ({
                key: color,
                label: (
                  <div 
                    style={{ width: 20, height: 20, background: color, borderRadius: 4 }}
                    onClick={() => setNewTagColor(color)}
                  />
                )
              }))
            }}
          >
            <div 
              style={{ 
                width: 32, 
                height: 32, 
                borderRadius: 4, 
                background: newTagColor,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <span style={{ color: 'white', fontSize: 10 }}>▼</span>
            </div>
          </Dropdown>
          <Input 
            placeholder="Nombre de la etiqueta"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            style={{ flex: 1 }}
          />
        </div>
      </Modal>

      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>Unidades asignadas a -</span>
            <span style={{ fontWeight: 400 }}>Etiqueta</span>
            {selectedTag && (
              <Tag color={selectedTag.color} style={{ borderRadius: 4, marginLeft: 8 }}>
                {selectedTag.name}
              </Tag>
            )}
          </div>
        }
        open={viewUnitsModalOpen}
        onCancel={() => setViewUnitsModalOpen(false)}
        width={700}
        footer={[
          <Button key="cancel" onClick={() => setViewUnitsModalOpen(false)}>Cancelar</Button>
        ]}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Input
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            placeholder="Buscar unidad"
            value={unitSearchText}
            onChange={(e) => setUnitSearchText(e.target.value)}
            style={{ width: 240 }}
          />
          <Text style={{ color: '#8c8c8c' }}>Unidades asignadas: <span style={{ fontWeight: 600 }}>5</span>/100</Text>
        </div>
        
        <Table
          columns={assignedUnitsColumns}
          dataSource={mockAssignedUnits}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Modal>
    </div>
  );
};

export default TagsList;
