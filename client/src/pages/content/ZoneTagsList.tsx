import React, { useState } from 'react';
import { PlusOutlined, MoreOutlined, EditOutlined, UnorderedListOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Dropdown, Modal, Input, Tag, Typography } from 'antd';
import type { MenuProps } from 'antd';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';

const { Text } = Typography;

interface ZoneTag {
  id: string;
  name: string;
  color: string;
  zonesCount: number;
}

interface AssignedZone {
  id: string;
  icon: string;
  name: string;
  description: string;
}

const mockZoneTags: ZoneTag[] = [
  { id: '1', name: 'zona de peligro', color: '#E53935', zonesCount: 1 },
];

const mockAssignedZones: Record<string, AssignedZone[]> = {
  '1': [
    { id: '2', icon: '📍', name: 'Valle del rey', description: '-' },
  ],
};

const ZoneTagsList: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [tags, setTags] = useState<ZoneTag[]>(mockZoneTags);
  const [viewZonesModalOpen, setViewZonesModalOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState<ZoneTag | null>(null);
  const [searchText, setSearchText] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const pageSize = 100;

  const handleViewZones = (tag: ZoneTag) => {
    setSelectedTag(tag);
    setViewZonesModalOpen(true);
  };

  const handleRemoveZone = (zoneId: string) => {
    if (selectedTag) {
      setTags(prev => prev.map(t => 
        t.id === selectedTag.id 
          ? { ...t, zonesCount: Math.max(0, t.zonesCount - 1) }
          : t
      ));
    }
  };

  const handleCreateTag = () => {
    if (newTagName.trim()) {
      const newTag: ZoneTag = {
        id: `tag-${Date.now()}`,
        name: newTagName.trim(),
        color: '#E53935',
        zonesCount: 0,
      };
      setTags(prev => [newTag, ...prev]);
      setNewTagName('');
      setCreateModalOpen(false);
    }
  };

  const handleDeleteTag = (tagId: string) => {
    setTags(prev => prev.filter(t => t.id !== tagId));
  };

  const getRowMenuItems = (record: ZoneTag): MenuProps['items'] => [
    { 
      key: 'edit', 
      label: 'Editar etiqueta',
      icon: <EditOutlined />,
    },
    { 
      key: 'view', 
      label: 'Ver zonas',
      icon: <UnorderedListOutlined />,
      onClick: () => handleViewZones(record),
    },
    { 
      key: 'delete', 
      label: 'Eliminar etiqueta',
      icon: <DeleteOutlined />,
      danger: true,
      onClick: () => handleDeleteTag(record.id),
    },
  ];

  const columns: DefaultTableColumn<ZoneTag>[] = [
    {
      key: 'name',
      title: 'Nombre',
      dataIndex: 'name',
      render: (_, record) => (
        <Tag 
          color={record.color} 
          style={{ 
            borderRadius: 4,
            padding: '2px 8px',
            fontWeight: 500,
          }}
        >
          {record.name}
        </Tag>
      ),
    },
    {
      key: 'actions',
      title: '',
      dataIndex: 'id',
      width: 60,
      align: 'right',
      render: (_, record) => (
        <Dropdown 
          menu={{ items: getRowMenuItems(record) }} 
          trigger={['click']}
          placement="bottomRight"
        >
          <Button 
            type="text" 
            icon={<MoreOutlined />}
            onClick={(e) => e.stopPropagation()}
            data-testid={`button-tag-menu-${record.id}`}
          />
        </Dropdown>
      ),
    },
  ];

  const assignedZonesColumns: DefaultTableColumn<AssignedZone>[] = [
    {
      key: 'icon',
      title: 'Ícono',
      dataIndex: 'icon',
      width: 60,
      render: (value) => <span style={{ fontSize: 20 }}>{value}</span>,
    },
    {
      key: 'name',
      title: 'Nombre',
      dataIndex: 'name',
      width: 200,
      sortable: true,
    },
    {
      key: 'description',
      title: 'Descripción',
      dataIndex: 'description',
      width: 200,
      sortable: true,
    },
    {
      key: 'actions',
      title: 'Acciones',
      dataIndex: 'id',
      width: 100,
      render: (_, record) => (
        <Button 
          type="link" 
          danger
          onClick={() => handleRemoveZone(record.id)}
          data-testid={`button-remove-zone-${record.id}`}
        >
          Remover
        </Button>
      ),
    },
  ];

  const assignedZones = selectedTag ? (mockAssignedZones[selectedTag.id] || []) : [];
  const filteredZones = assignedZones.filter(z => 
    z.name.toLowerCase().includes(searchText.toLowerCase())
  );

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
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: -40, marginBottom: 16 }}>
          <Text style={{ color: '#8c8c8c' }}>
            Etiquetas usadas: <strong>{tags.length}/100</strong>
          </Text>
        </div>
      </div>
      
      <div style={{ padding: '0 24px 24px 24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          <DefaultTable
            columns={columns}
            data={tags}
            rowKey="id"
            emptyTitle="No hay etiquetas"
            emptyDescription="No se encontraron etiquetas de zonas."
            scrollY="auto"
            scrollX={false}
            showColumnCustomizer={false}
          />
        </ModulePanel>
        
        <TablePagination
          current={currentPage}
          pageSize={pageSize}
          total={tags.length}
          onChange={(page: number) => setCurrentPage(page)}
          itemName="Elementos"
        />
      </div>

      <Modal
        open={viewZonesModalOpen}
        onCancel={() => {
          setViewZonesModalOpen(false);
          setSelectedTag(null);
          setSearchText('');
        }}
        footer={
          <Button onClick={() => {
            setViewZonesModalOpen(false);
            setSelectedTag(null);
            setSearchText('');
          }}>
            Cancelar
          </Button>
        }
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>Zonas asignadas a - Etiqueta</span>
            {selectedTag && (
              <Tag color={selectedTag.color} style={{ marginLeft: 4 }}>
                {selectedTag.name}
              </Tag>
            )}
          </div>
        }
        width={700}
      >
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Input
            placeholder="Buscar zona"
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
            data-testid="input-search-zone"
          />
          <Text style={{ color: '#8c8c8c' }}>
            Zonas asignadas: <strong>{filteredZones.length}/100</strong>
          </Text>
        </div>
        
        <DefaultTable
          columns={assignedZonesColumns}
          data={filteredZones}
          rowKey="id"
          emptyTitle="No hay zonas asignadas"
          emptyDescription="Esta etiqueta no tiene zonas asignadas."
        />
      </Modal>

      <Modal
        open={createModalOpen}
        onCancel={() => {
          setCreateModalOpen(false);
          setNewTagName('');
        }}
        onOk={handleCreateTag}
        okText="Crear"
        cancelText="Cancelar"
        title="Crear etiqueta"
        okButtonProps={{ disabled: !newTagName.trim() }}
      >
        <div style={{ marginTop: 16 }}>
          <Text style={{ display: 'block', marginBottom: 8 }}>Nombre de la etiqueta</Text>
          <Input
            placeholder="Nombre de la etiqueta"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            data-testid="input-tag-name"
          />
        </div>
      </Modal>
    </div>
  );
};

export default ZoneTagsList;
