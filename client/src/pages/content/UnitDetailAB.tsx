import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { 
  Typography, Button, Tabs, Dropdown, Input, Select, Avatar, Tag, Table, 
  Modal, Popover, message, Checkbox, Radio, Segmented
} from 'antd';
import { 
  ArrowLeftOutlined, EditOutlined, MoreOutlined, ShareAltOutlined, 
  CopyOutlined, DeleteOutlined, PlusOutlined, PaperClipOutlined,
  SettingOutlined, LinkOutlined, CarOutlined, InfoCircleOutlined,
  CalendarOutlined, QuestionCircleOutlined, SwapOutlined
} from '@ant-design/icons';
import { DatePicker } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { CustomPagination } from '../../components/common/CustomPagination';
import { AutoRelatedLists } from '../../components/common/RelatedListSection';
import { loadTemplateSections } from '../../components/common/DynamicTemplateSections';
import { LocationDisplay } from '../../components/common/LocationPicker';
import type { LocationValue } from '../../components/common/LocationPicker';
import type { SectionDefinition, FieldType } from '../../lib/customModulesStore';

const { Title, Text } = Typography;

interface Note {
  id: string;
  text: string;
  author: string;
  date: string;
  avatar?: string;
}

interface Attachment {
  id: string;
  name: string;
  uploadDate: string;
  size: string;
}

interface UnitData {
  id: string;
  name: string;
  description: string;
  icon: string;
  plates: string;
  vin: string;
  assignedDevice: string;
  createdBy: string;
  createdAt: string;
  modifiedBy: string;
  modifiedAt: string;
  odometer: number | null;
  connectionDate: string | null;
  connectionDaysAgo: number | null;
  movementSpeed: number;
  stoppedTime: number;
  distanceCalculation: string;
  notes: Note[];
  tags: { id: string; name: string; color: string }[];
  attachments: Attachment[];
}

const mockUnits: Record<string, UnitData> = {
  '1': {
    id: '1',
    name: 'Uniadad de prueba 123',
    description: '-',
    icon: 'car',
    plates: '-',
    vin: '-',
    assignedDevice: '-',
    createdBy: 'jesus.haro@numaris.com',
    createdAt: '16 Diciembre 2025, 12:34',
    modifiedBy: 'jesus.haro@numaris.com',
    modifiedAt: '16 Diciembre 2025, 12:34',
    odometer: null,
    connectionDate: null,
    connectionDaysAgo: null,
    movementSpeed: 3,
    stoppedTime: 5,
    distanceCalculation: 'Lineal',
    notes: [],
    tags: [],
    attachments: []
  },
  '15': {
    id: '15',
    name: 'Daniel Sanchez',
    description: '-',
    icon: 'car',
    plates: '-',
    vin: '-',
    assignedDevice: '863719067340225',
    createdBy: 'david.barba@numaris.com',
    createdAt: '29 Septiembre 2025, 13:32',
    modifiedBy: 'david.barba@numaris.com',
    modifiedAt: '3 Octubre 2025, 12:56',
    odometer: 873113,
    connectionDate: '21 Ene',
    connectionDaysAgo: 13,
    movementSpeed: 3,
    stoppedTime: 5,
    distanceCalculation: 'Lineal',
    notes: [
      { id: '1', text: 'Probando', author: 'david.barba@numaris.com', date: '03 Octubre 2025' }
    ],
    tags: [
      { id: '1', name: '14 Etiqueta', color: '#87d068' },
      { id: '2', name: 'Pruebas AI', color: '#2db7f5' },
      { id: '3', name: 'VIP', color: '#faad14' }
    ],
    attachments: [
      { id: '1', name: '2.png', uploadDate: '05/11/2025, 03:12 pm', size: '0.72 MB' }
    ]
  }
};

const UNIT_DEFAULT_SECTIONS: SectionDefinition[] = [{
  id: 's_system_general',
  name: 'Información general',
  order: 0,
  fields: [
    { id: 'sys_field_icon', label: 'Icono', key: 'icon', type: 'icon_picker' as FieldType, required: true, settings: {} },
    { id: 'sys_field_description', label: 'Descripción', key: 'description', type: 'textarea' as FieldType, required: false, settings: {} },
    { id: 'sys_field_plates', label: 'Placas', key: 'plates', type: 'text' as FieldType, required: true, settings: {} },
    { id: 'sys_field_vin', label: 'VIN', key: 'vin', type: 'text' as FieldType, required: true, settings: {} },
  ],
}];

export type ABVariant = 'A' | 'B';

export function getABVariant(): ABVariant {
  return (localStorage.getItem('unitDetailABVariant') as ABVariant) || 'A';
}

function renderField(field: any, unitValues: Record<string, any>, unit: UnitData, variant?: ABVariant) {
  const val = unitValues[field.key];
  const displayVal = val && val !== '-' ? val : '-';
  if (field.key === 'icon') {
    return (
      <div key={field.id}>
        <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>{field.label}:</Text>
        <CarOutlined style={{ fontSize: 20 }} />
      </div>
    );
  }
  if (field.type === 'checkbox') {
    return (
      <div key={field.id}>
        <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>{field.label}:</Text>
        <Text>{val ? 'Sí' : 'No'}</Text>
      </div>
    );
  }
  if (field.type === 'location' && val && typeof val === 'object' && val.lat != null) {
    if (variant === 'B') {
      const mapsUrl = `https://www.google.com/maps?q=${val.lat},${val.lng}`;
      return (
        <div key={field.id} style={{ gridColumn: field.colSpan === 2 ? '1 / -1' : undefined }}>
          <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>{field.label}:</Text>
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#1867FF', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            {val.address || `${val.lat}, ${val.lng}`}
          </a>
        </div>
      );
    }
    return (
      <div key={field.id} style={{ gridColumn: field.colSpan === 2 ? '1 / -1' : undefined }}>
        <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>{field.label}:</Text>
        <LocationDisplay value={val as LocationValue} />
      </div>
    );
  }
  return (
    <div key={field.id}>
      <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>{field.label}:</Text>
      <Text>{displayVal}</Text>
    </div>
  );
}

function renderCreatedModified(unit: UnitData) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 24, borderTop: '1px solid #f0f0f0', paddingTop: 24 }}>
      <div>
        <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Creado por:</Text>
        <a style={{ color: '#1867FF' }}>{unit.createdBy}</a>
        <Text style={{ color: '#8c8c8c', marginLeft: 8 }}>{unit.createdAt}</Text>
      </div>
      <div>
        <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Modificado por:</Text>
        <a style={{ color: '#1867FF' }}>{unit.modifiedBy}</a>
        <Text style={{ color: '#8c8c8c', marginLeft: 8 }}>{unit.modifiedAt}</Text>
      </div>
    </div>
  );
}

const UnitDetailAB: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [abVariant, setAbVariant] = useState<ABVariant>(getABVariant());
  const [activeTab, setActiveTab] = useState('general');

  const handleVariantChange = useCallback((val: string | number) => {
    const v = val as ABVariant;
    setAbVariant(v);
    localStorage.setItem('unitDetailABVariant', v);
    window.dispatchEvent(new Event('ab-variant-change'));
  }, []);
  const [odometerPopoverOpen, setOdometerPopoverOpen] = useState(false);
  const [odometerValue, setOdometerValue] = useState('');
  const [createTagModalOpen, setCreateTagModalOpen] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#52c41a');
  const [attachModalOpen, setAttachModalOpen] = useState(false);
  const [attachmentPage, setAttachmentPage] = useState(1);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareTab, setShareTab] = useState('create');
  const [shareLinkName, setShareLinkName] = useState('');
  const [shareAdditionalInfo, setShareAdditionalInfo] = useState('');
  const [movementModalOpen, setMovementModalOpen] = useState(false);
  const [distanceModalOpen, setDistanceModalOpen] = useState(false);
  const [movementSpeed, setMovementSpeed] = useState('3');
  const [stoppedTime, setStoppedTime] = useState('5');
  const [distanceType, setDistanceType] = useState('linear');

  const unit = mockUnits[id || '1'] || mockUnits['1'];
  const templateSections = useMemo(() => loadTemplateSections('sys_units', UNIT_DEFAULT_SECTIONS), []);

  const demoLocation = { address: 'Av. Paseo de la Reforma 505, Cuauhtémoc, CDMX', lat: 19.4284, lng: -99.1676 };

  const unitValues: Record<string, any> = {
    name: unit.name,
    icon: unit.icon,
    description: unit.description,
    plates: unit.plates,
    vin: unit.vin,
    assignedDevice: unit.assignedDevice,
  };

  const allTemplateFields = templateSections.flatMap(s => s.fields);
  allTemplateFields.forEach(f => {
    if (f.type === 'location' && !unitValues[f.key]) {
      unitValues[f.key] = demoLocation;
    }
  });

  const menuItems = [
    { key: 'share', label: 'Compartir ubicación', icon: <ShareAltOutlined /> },
    { key: 'duplicate', label: 'Duplicar unidad', icon: <CopyOutlined /> },
    { type: 'divider' as const },
    { key: 'delete', label: 'Eliminar unidad', icon: <DeleteOutlined />, danger: true },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key === 'delete') {
      Modal.confirm({
        title: '¿Eliminar unidad?',
        content: `Se eliminará permanentemente "${unit.name}". Esta acción no se puede deshacer.`,
        okText: 'Eliminar',
        okButtonProps: { danger: true },
        cancelText: 'Cancelar',
        onOk: async () => {
          try {
            const response = await fetch(`/api/units/${id}`, {
              method: 'DELETE',
            });
            if (response.ok) {
              message.success('Unidad eliminada');
              navigate('/contenido/unidades');
            } else {
              message.error('Error al eliminar la unidad');
            }
          } catch (error) {
            message.error('Error al eliminar la unidad');
          }
        }
      });
    } else if (key === 'share') {
      setShareModalOpen(true);
    } else if (key === 'duplicate') {
      message.success('Unidad duplicada');
    }
  };

  const handleSaveOdometer = () => {
    message.success('Odómetro actualizado');
    setOdometerPopoverOpen(false);
  };

  const handleCreateTag = () => {
    message.success('Etiqueta creada');
    setCreateTagModalOpen(false);
    setNewTagName('');
  };

  const odometerPopoverContent = (
    <div style={{ width: 200 }}>
      <div style={{ marginBottom: 8, fontWeight: 500 }}>Valor de odómetro</div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <Input 
          value={odometerValue || (unit.odometer?.toLocaleString() || '')}
          onChange={(e) => setOdometerValue(e.target.value)}
          placeholder="0"
          style={{ flex: 1 }}
        />
        <span style={{ alignSelf: 'center', color: '#8c8c8c' }}>Km</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 12 }}>
        <InfoCircleOutlined style={{ color: '#1867FF', marginTop: 2 }} />
        <Text style={{ fontSize: 12, color: '#8c8c8c' }}>
          Asegúrate que el dispositivo se encuentre encendido y reportando.
        </Text>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <Button size="small" onClick={() => setOdometerPopoverOpen(false)}>Cancelar</Button>
        <Button size="small" type="primary" onClick={handleSaveOdometer}>Guardar</Button>
      </div>
    </div>
  );

  const attachmentColumns = [
    {
      title: 'Nombre del archivo',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <PaperClipOutlined style={{ color: '#8c8c8c' }} />
          <a style={{ color: '#1867FF' }}>{name}</a>
        </span>
      ),
    },
    {
      title: 'Fecha de carga',
      dataIndex: 'uploadDate',
      key: 'uploadDate',
    },
    {
      title: 'Tamaño',
      dataIndex: 'size',
      key: 'size',
    },
    {
      title: '',
      key: 'actions',
      width: 40,
      render: () => (
        <Dropdown menu={{ items: [{ key: 'delete', label: 'Eliminar', danger: true }] }}>
          <MoreOutlined style={{ cursor: 'pointer', color: '#8c8c8c' }} />
        </Dropdown>
      ),
    },
  ];

  const tagColors = ['#52c41a', '#1890ff', '#faad14', '#f5222d', '#722ed1', '#eb2f96', '#13c2c2'];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ 
        background: '#fff', 
        padding: '16px 24px', 
        borderBottom: '1px solid #f0f0f0',
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button 
            icon={<ArrowLeftOutlined />} 
            onClick={() => navigate('/contenido/unidades')}
            style={{ borderRadius: 8 }}
            data-testid="button-back"
          />
          <Title level={4} style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>{unit.name}</Title>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button 
            onClick={() => navigate(`/contenido/unidades/${id}/edit`)}
            data-testid="button-edit"
          >
            Editar
          </Button>
          <Dropdown menu={{ items: menuItems, onClick: handleMenuClick }} trigger={['click']}>
            <Button icon={<MoreOutlined />} data-testid="button-more-options" />
          </Dropdown>
        </div>
      </div>

      <div style={{ display: 'flex', padding: '0 24px', background: '#fff', borderBottom: '1px solid #f0f0f0', justifyContent: 'space-between', alignItems: 'center' }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            { key: 'general', label: 'Información general' },
            { key: 'advanced', label: 'Configuración Avanzada' }
          ]}
          style={{ marginBottom: 0 }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Text style={{ color: '#8c8c8c', fontSize: 13 }}>Conexión</Text>
          {unit.connectionDate ? (
            <>
              <Text style={{ fontWeight: 500, fontSize: 13 }}>{unit.connectionDate}</Text>
              <Text style={{ color: '#8c8c8c', fontSize: 13 }}>/ Hace {unit.connectionDaysAgo} días</Text>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f5222d', display: 'inline-block' }} />
            </>
          ) : (
            <Text style={{ color: '#8c8c8c', fontSize: 13 }}>Sin reportar</Text>
          )}
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24, background: '#fff' }}>
        {activeTab === 'general' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {abVariant === 'A' ? (
              <>
                {templateSections.filter(s => s.id !== 'section_system').map((section, idx) => {
                  const hasNameField = section.fields.some(f => f.id === 'sys_name_id' || f.key === 'name');
                  const otherFields = section.fields.filter(f => f.id !== 'sys_name_id' && f.key !== 'name');
                  const isFirst = idx === 0;
                  return (
                    <div key={section.id} id={`section-form-${section.id}`} style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                        <Title level={5} style={{ margin: 0, fontWeight: 600 }}>{section.name}</Title>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                        {hasNameField && (
                          <div>
                            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre:</Text>
                            <Text style={{ fontWeight: 500 }}>{unit.name}</Text>
                          </div>
                        )}
                        {otherFields.map(field => renderField(field, unitValues, unit, 'A'))}
                      </div>
                      {isFirst && renderCreatedModified(unit)}
                    </div>
                  );
                })}
              </>
            ) : (
              <div id="section-form-merged" style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24 }}>
                {templateSections.filter(s => s.id !== 'section_system').map((section, idx, arr) => {
                  const hasNameField = section.fields.some(f => f.id === 'sys_name_id' || f.key === 'name');
                  const otherFields = section.fields.filter(f => f.id !== 'sys_name_id' && f.key !== 'name');
                  const isFirst = idx === 0;
                  const isLast = idx === arr.length - 1;
                  return (
                    <div key={section.id}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                        <Title level={5} style={{ margin: 0, fontWeight: 600 }}>{section.name}</Title>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                        {hasNameField && (
                          <div>
                            <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre:</Text>
                            <Text style={{ fontWeight: 500 }}>{unit.name}</Text>
                          </div>
                        )}
                        {otherFields.map(field => renderField(field, unitValues, unit, 'B'))}
                      </div>
                      {isFirst && renderCreatedModified(unit)}
                      {!isLast && (
                        <div style={{ borderTop: '1px solid #f0f0f0', margin: '24px 0' }} />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div id="section-odometer" style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Text style={{ fontWeight: 600 }}>Odómetro</Text>
                <Text style={{ color: unit.odometer ? '#3F3F3F' : '#8c8c8c' }}>
                  {unit.odometer ? `${unit.odometer.toLocaleString()} Km` : 'No disponible'}
                </Text>
              </div>
              <Popover
                content={odometerPopoverContent}
                trigger="click"
                open={odometerPopoverOpen}
                onOpenChange={setOdometerPopoverOpen}
                placement="bottomRight"
              >
                <Button icon={<EditOutlined />} data-testid="button-edit-odometer">
                  Editar
                </Button>
              </Popover>
            </div>

            <AutoRelatedLists targetModuleId="sys_units" currentRecordId={id || '1'} />

            <div id="section-notes" style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <Title level={5} style={{ margin: 0, fontWeight: 600 }}>Notas</Title>
                <Select defaultValue="recent" style={{ width: 180 }} size="small">
                  <Select.Option value="recent">Recientes al principio</Select.Option>
                  <Select.Option value="oldest">Antiguas al principio</Select.Option>
                </Select>
              </div>
              
              <Input.TextArea 
                placeholder="Agregar nota..." 
                rows={2} 
                style={{ marginBottom: 16, background: '#fafafa', border: '1px solid #f0f0f0' }}
              />
              
              {unit.notes.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {unit.notes.map((note) => (
                    <div key={note.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                      <Avatar size="small" style={{ background: '#e6f7ff', color: '#1867FF' }}>
                        {note.author[0].toUpperCase()}
                      </Avatar>
                      <div>
                        <Text style={{ fontWeight: 500, display: 'block' }}>{note.text}</Text>
                        <Text style={{ color: '#8c8c8c', fontSize: 12 }}>
                          {note.date} por <a style={{ color: '#1867FF' }}>{note.author}</a>
                        </Text>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div id="section-tags" style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <Title level={5} style={{ margin: 0, fontWeight: 600 }}>Etiquetas</Title>
                <Button 
                  icon={<PlusOutlined />} 
                  onClick={() => setCreateTagModalOpen(true)}
                  data-testid="button-create-tag"
                >
                  Crear
                </Button>
              </div>
              
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {unit.tags.map((tag) => (
                  <Tag key={tag.id} color={tag.color} style={{ borderRadius: 4 }}>
                    {tag.name}
                  </Tag>
                ))}
                <Input 
                  placeholder="Asignar etiquetas" 
                  style={{ width: 150, border: 'none', background: 'transparent' }}
                  suffix={<Text style={{ color: '#d9d9d9', fontSize: 12 }}>0 / 10</Text>}
                />
              </div>
            </div>

            <div id="section-attachments" style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <Title level={5} style={{ margin: 0, fontWeight: 600 }}>Archivos adjuntos</Title>
                <Button 
                  icon={<PlusOutlined />} 
                  onClick={() => setAttachModalOpen(true)}
                  data-testid="button-attach-file"
                >
                  Adjuntar
                </Button>
              </div>
              
              {unit.attachments.length > 0 ? (
                <>
                  <Table 
                    columns={attachmentColumns}
                    dataSource={unit.attachments}
                    rowKey="id"
                    pagination={false}
                    size="small"
                  />
                  <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center' }}>
                    <CustomPagination
                      current={attachmentPage}
                      pageSize={10}
                      total={unit.attachments.length}
                      onChange={setAttachmentPage}
                      itemName="Elementos"
                    />
                  </div>
                </>
              ) : null}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                <LinkOutlined style={{ color: '#8c8c8c' }} />
                <Title level={5} style={{ margin: 0, fontWeight: 600 }}>Configuración Avanzada</Title>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, overflow: 'hidden' }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    padding: '12px 16px',
                    borderBottom: '1px solid #f0f0f0',
                    background: '#fff'
                  }}>
                    <Text style={{ fontWeight: 600, fontSize: 14 }}>Estado de movimiento</Text>
                    <SettingOutlined 
                      style={{ color: '#8c8c8c', cursor: 'pointer', fontSize: 14 }} 
                      onClick={() => setMovementModalOpen(true)}
                      data-testid="button-movement-settings"
                    />
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    padding: '10px 16px',
                    borderBottom: '1px solid #f0f0f0'
                  }}>
                    <Text style={{ color: '#595959', fontSize: 13 }}>Unidad en movimiento</Text>
                    <Text style={{ fontSize: 13 }}>{unit.movementSpeed} Km/h</Text>
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    padding: '10px 16px'
                  }}>
                    <Text style={{ color: '#595959', fontSize: 13 }}>Unidad detenida</Text>
                    <Text style={{ fontSize: 13 }}>{unit.stoppedTime} min</Text>
                  </div>
                </div>
                
                <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, overflow: 'hidden' }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    padding: '12px 16px',
                    borderBottom: '1px solid #f0f0f0',
                    background: '#fff'
                  }}>
                    <Text style={{ fontWeight: 600, fontSize: 14 }}>Distancia</Text>
                    <SettingOutlined 
                      style={{ color: '#8c8c8c', cursor: 'pointer', fontSize: 14 }} 
                      onClick={() => setDistanceModalOpen(true)}
                      data-testid="button-distance-settings"
                    />
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    padding: '10px 16px'
                  }}>
                    <Text style={{ color: '#595959', fontSize: 13 }}>Cálculo de distancia</Text>
                    <Text style={{ fontSize: 13 }}>{unit.distanceCalculation}</Text>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Modal
        title="Crear etiqueta"
        open={createTagModalOpen}
        onCancel={() => setCreateTagModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setCreateTagModalOpen(false)}>Cancelar</Button>,
          <Button key="create" type="primary" onClick={handleCreateTag}>Crear</Button>
        ]}
      >
        <Text style={{ display: 'block', marginBottom: 16, color: '#8c8c8c' }}>
          Las etiquetas creadas serán exclusivas de este módulo. Puedes crear una etiqueta con nombre único. El color se generará aleatoriamente, pero puedes personalizarlo si lo deseas.
        </Text>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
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
              <span style={{ color: 'white', fontSize: 10 }}>▼</span>
            </Dropdown>
          </div>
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
        title="Adjuntar archivo"
        open={attachModalOpen}
        onCancel={() => setAttachModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setAttachModalOpen(false)}>Cancelar</Button>,
          <Button key="attach" type="primary">Adjuntar</Button>
        ]}
      >
        <div 
          style={{ 
            border: '2px dashed #d9d9d9', 
            borderRadius: 8, 
            padding: 40, 
            textAlign: 'center',
            marginBottom: 16
          }}
        >
          <PlusOutlined style={{ fontSize: 32, color: '#8c8c8c', marginBottom: 16 }} />
          <div>
            <Text>Haz clic aquí o arrastra el archivo para adjuntarlo</Text>
          </div>
          <Text style={{ color: '#8c8c8c', fontSize: 12 }}>
            JPG, PNG, PDF, XLS, CSV, DOC
          </Text>
          <br />
          <Text style={{ color: '#8c8c8c', fontSize: 12 }}>
            (Solo se permite un archivo. Tamaño máximo 10 mb)
          </Text>
        </div>
        <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block' }}>
          *El nombre del archivo no debe contener espacios en blanco.
        </Text>
        <Text style={{ color: '#8c8c8c', fontSize: 12 }}>
          Caracteres permitidos: ( ) @ # $ % &
        </Text>
      </Modal>

      <Modal
        title="Compartir ubicación"
        open={shareModalOpen}
        onCancel={() => setShareModalOpen(false)}
        width={560}
        footer={[
          <Button key="cancel" onClick={() => setShareModalOpen(false)}>Cancelar</Button>,
          <Button key="create" type="primary" onClick={() => { message.success('Enlace creado'); setShareModalOpen(false); }}>
            Crear enlace
          </Button>
        ]}
      >
        <Tabs
          activeKey={shareTab}
          onChange={setShareTab}
          items={[
            { key: 'create', label: 'Crear enlace' },
            { key: 'links', label: 'Enlaces' }
          ]}
          style={{ marginBottom: 16 }}
        />
        
        {shareTab === 'create' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <Text style={{ display: 'block', marginBottom: 4, color: '#3F3F3F' }}>
                * Unidad(es) a compartir
              </Text>
              <div style={{ display: 'flex', gap: 8 }}>
                <Input 
                  value={unit.name}
                  disabled
                  style={{ flex: 1, background: '#fafafa' }}
                />
                <Button>Editar Unidad(es)</Button>
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                  <Text style={{ color: '#3F3F3F' }}>* Nombre del enlace</Text>
                  <QuestionCircleOutlined style={{ color: '#8c8c8c', fontSize: 12 }} />
                </div>
                <Input 
                  placeholder="Agregar nombre"
                  value={shareLinkName}
                  onChange={(e) => setShareLinkName(e.target.value)}
                />
              </div>
              
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                  <Text style={{ color: '#3F3F3F' }}>Información adicional</Text>
                  <QuestionCircleOutlined style={{ color: '#8c8c8c', fontSize: 12 }} />
                </div>
                <Input 
                  placeholder="Agregar información adicional"
                  value={shareAdditionalInfo}
                  onChange={(e) => setShareAdditionalInfo(e.target.value)}
                />
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <Text style={{ display: 'block', marginBottom: 4, color: '#3F3F3F' }}>
                  * Fecha / hora de inicio
                </Text>
                <DatePicker 
                  placeholder="Seleccionar fecha"
                  style={{ width: '100%' }}
                  suffixIcon={<CalendarOutlined />}
                  showTime
                />
              </div>
              
              <div>
                <Text style={{ display: 'block', marginBottom: 4, color: '#3F3F3F' }}>
                  * Fecha / hora de expiración
                </Text>
                <DatePicker 
                  placeholder="Seleccionar fecha"
                  style={{ width: '100%' }}
                  suffixIcon={<CalendarOutlined />}
                  showTime
                />
                <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginTop: 4 }}>
                  La vigencia máxima es de 90 días.
                </Text>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 40, color: '#8c8c8c' }}>
            No hay enlaces creados
          </div>
        )}
      </Modal>

      <Modal
        title="Configuración Avanzada"
        open={movementModalOpen}
        onCancel={() => setMovementModalOpen(false)}
        width={520}
        footer={[
          <Button key="cancel" onClick={() => setMovementModalOpen(false)}>Cancelar</Button>,
          <Button key="save" type="primary" onClick={() => { message.success('Configuración guardada'); setMovementModalOpen(false); }}>Guardar</Button>
        ]}
      >
        <Title level={5} style={{ margin: '0 0 8px 0', fontWeight: 600, fontSize: 18 }}>Estado de movimiento</Title>
        <Text style={{ display: 'block', marginBottom: 24, color: '#8c8c8c' }}>
          El estado de movimiento permite identificar si una unidad se encuentra en movimiento o detenida de acuerdo a los parámetros aquí definidos
        </Text>
        
        <div style={{ marginBottom: 24 }}>
          <Text style={{ fontWeight: 600, display: 'block', marginBottom: 12 }}>Unidad de movimiento:</Text>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Text style={{ color: '#595959' }}>Velocidad mínima de movimiento</Text>
            <QuestionCircleOutlined style={{ color: '#8c8c8c', fontSize: 14 }} />
          </div>
          <Input 
            value={movementSpeed}
            onChange={(e) => setMovementSpeed(e.target.value)}
            suffix={<Text style={{ color: '#8c8c8c' }}>Km/h</Text>}
            style={{ width: '100%' }}
          />
        </div>
        
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Checkbox defaultChecked />
            <Text style={{ fontWeight: 600 }}>Unidad detenida:</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Text style={{ color: '#595959' }}>Tiempo mínimo para considerar unidad detenida</Text>
            <QuestionCircleOutlined style={{ color: '#8c8c8c', fontSize: 14 }} />
          </div>
          <Input 
            value={stoppedTime}
            onChange={(e) => setStoppedTime(e.target.value)}
            suffix={<Text style={{ color: '#8c8c8c' }}>min</Text>}
            style={{ width: '100%' }}
          />
        </div>
      </Modal>

      <Modal
        title="Configuración de cálculo de distancia"
        open={distanceModalOpen}
        onCancel={() => setDistanceModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setDistanceModalOpen(false)}>Cancelar</Button>,
          <Button key="save" type="primary" onClick={() => { message.success('Configuración guardada'); setDistanceModalOpen(false); }}>Guardar</Button>
        ]}
      >
        <Text style={{ display: 'block', marginBottom: 16, color: '#8c8c8c' }}>
          Selecciona el método para calcular distancias recorridas por la unidad
        </Text>
        
        <Radio.Group value={distanceType} onChange={(e) => setDistanceType(e.target.value)} style={{ width: '100%' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div 
              style={{ 
                border: distanceType === 'linear' ? '2px solid #1867FF' : '1px solid #d9d9d9', 
                borderRadius: 8, 
                padding: 16,
                cursor: 'pointer'
              }}
              onClick={() => setDistanceType('linear')}
            >
              <Radio value="linear" style={{ width: '100%' }}>
                <div>
                  <Text style={{ fontWeight: 500, display: 'block' }}>Distancia lineal</Text>
                  <Text style={{ color: '#8c8c8c', fontSize: 12 }}>
                    El cálculo se realiza por medio de las coordenadas del GPS
                  </Text>
                </div>
              </Radio>
            </div>
            
            <div 
              style={{ 
                border: distanceType === 'relative' ? '2px solid #1867FF' : '1px solid #d9d9d9', 
                borderRadius: 8, 
                padding: 16,
                cursor: 'pointer'
              }}
              onClick={() => setDistanceType('relative')}
            >
              <Radio value="relative" style={{ width: '100%' }}>
                <div>
                  <Text style={{ fontWeight: 500, display: 'block' }}>Distancia relativa</Text>
                  <Text style={{ color: '#8c8c8c', fontSize: 12 }}>
                    El cálculo utiliza parámetros de distancia enviados por el dispositivo
                  </Text>
                </div>
              </Radio>
            </div>
          </div>
        </Radio.Group>
      </Modal>

      <div style={{
        position: 'fixed',
        bottom: 24,
        left: 125,
        transform: 'translateX(-50%)',
        zIndex: 1000,
        background: '#1a1a1a',
        borderRadius: 24,
        padding: '4px',
        display: 'flex',
        gap: 0,
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      }}>
        {(['A', 'B'] as ABVariant[]).map(v => (
          <div
            key={v}
            onClick={() => handleVariantChange(v)}
            data-testid={`ab-toggle-${v}`}
            style={{
              padding: '6px 16px',
              borderRadius: 20,
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              color: abVariant === v ? '#1a1a1a' : '#999',
              background: abVariant === v ? '#fff' : 'transparent',
              transition: 'all 0.2s ease',
              userSelect: 'none',
            }}
          >
            Versión {v}
          </div>
        ))}
      </div>
    </div>
  );
};

export default UnitDetailAB;
