import React, { useState } from 'react';
import { 
  Modal, Form, Input, Select, Row, Col, Typography, Tag, Popover, Divider, message, Transfer
} from 'antd';
import { 
  CarOutlined, EnvironmentOutlined, FileTextOutlined, BellOutlined, 
  BarChartOutlined, AlertOutlined, UserOutlined, SearchOutlined
} from '@ant-design/icons';
import { useScopesStore } from '../../lib/scopesStore';

const { Text } = Typography;
const { TextArea } = Input;

const MODULE_OPTIONS = [
  { label: 'Unidades', value: 'units', icon: <CarOutlined /> },
  { label: 'Zonas', value: 'zones', icon: <EnvironmentOutlined /> },
  { label: 'Reglas', value: 'rules', icon: <FileTextOutlined /> },
  { label: 'Eventos', value: 'events', icon: <BellOutlined /> },
  { label: 'Reportes', value: 'reports', icon: <BarChartOutlined /> },
  { label: 'Dispositivos', value: 'devices', icon: <AlertOutlined /> },
];

const MOCK_TAGS = [
  { label: 'Sensor de temperatura', color: '#91caff' },
  { label: 'Santa Mónica', color: '#5cdbd3' },
  { label: 'Santa María', color: '#ffc069' },
  { label: 'Sensor de movimiento', color: '#95de64' },
  { label: 'Santa Clara', color: '#d9f7be' },
  { label: 'Zona Norte', color: '#91caff' },
  { label: 'Flota Premium', color: '#b37feb' },
  { label: 'Walmart', color: '#ffc069' },
  { label: 'CDMX', color: '#5cdbd3' },
  { label: 'Monterrey', color: '#95de64' },
  { label: 'Ventas', color: '#ff9c6e' },
];

const MOCK_RECORDS: { [key: string]: { key: string; title: string }[] } = {
  units: [
    { key: 'unit-1', title: 'Unidad 001 - Ford F-150' },
    { key: 'unit-2', title: 'Unidad 002 - Chevrolet Silverado' },
    { key: 'unit-3', title: 'Unidad 003 - RAM 1500' },
    { key: 'unit-4', title: 'Unidad 004 - Toyota Hilux' },
    { key: 'unit-5', title: 'Unidad 005 - Nissan Frontier' },
  ],
  zones: [
    { key: 'zone-1', title: 'Zona Norte CDMX' },
    { key: 'zone-2', title: 'Zona Sur CDMX' },
    { key: 'zone-3', title: 'Zona Centro' },
    { key: 'zone-4', title: 'Monterrey' },
  ],
  rules: [
    { key: 'rule-1', title: 'Regla de velocidad máxima' },
    { key: 'rule-2', title: 'Regla de geocerca' },
    { key: 'rule-3', title: 'Regla de horario' },
  ],
  events: [
    { key: 'event-1', title: 'Exceso de velocidad' },
    { key: 'event-2', title: 'Entrada a geocerca' },
    { key: 'event-3', title: 'Salida de geocerca' },
  ],
  reports: [
    { key: 'report-1', title: 'Reporte de recorridos' },
    { key: 'report-2', title: 'Reporte de consumo' },
    { key: 'report-3', title: 'Reporte de eventos' },
  ],
  devices: [
    { key: 'device-1', title: 'GPS Tracker Pro' },
    { key: 'device-2', title: 'Sensor de temperatura' },
    { key: 'device-3', title: 'Sensor de combustible' },
  ],
};

interface ModuleRestriction {
  tags: string[];
  records: string[];
  accessType?: 'all' | 'show_selected' | 'hide_selected';
}

interface NewAccessRuleModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (ruleId: string) => void;
}

export const NewAccessRuleModal: React.FC<NewAccessRuleModalProps> = ({
  open,
  onClose,
  onSuccess
}) => {
  const { addScope } = useScopesStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [restrictionsByModule, setRestrictionsByModule] = useState<{ [key: string]: ModuleRestriction }>({});
  const [tagSearchByModule, setTagSearchByModule] = useState<{ [key: string]: string }>({});
  const [tagPopoverOpen, setTagPopoverOpen] = useState<{ [key: string]: boolean }>({});
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [currentTransferModule, setCurrentTransferModule] = useState<string | null>(null);
  const [tempSelectedRecords, setTempSelectedRecords] = useState<string[]>([]);

  const handleModuleAccessTypeChange = (moduleKey: string, accessType: 'all' | 'show_selected' | 'hide_selected') => {
    setRestrictionsByModule(prev => ({
      ...prev,
      [moduleKey]: { 
        tags: accessType === 'all' ? [] : (prev[moduleKey]?.tags || []), 
        records: accessType === 'all' ? [] : (prev[moduleKey]?.records || []),
        accessType
      }
    }));
  };

  const handleModuleTagsChange = (moduleKey: string, tags: string[]) => {
    setRestrictionsByModule(prev => ({
      ...prev,
      [moduleKey]: { 
        tags, 
        records: prev[moduleKey]?.records || [],
        accessType: prev[moduleKey]?.accessType || 'all'
      }
    }));
  };

  const handleSave = () => {
    if (!name.trim()) {
      message.error('El nombre es requerido');
      return;
    }

    const newScope = {
      name,
      description,
      strategy: 'inclusion' as const,
      tags: Object.values(restrictionsByModule).flatMap(r => r.tags),
      color: '#1890ff',
      userCount: 0,
      status: 'active' as const
    };

    addScope(newScope);
    message.success('Regla de acceso creada exitosamente');
    
    setName('');
    setDescription('');
    setRestrictionsByModule({});
    
    if (onSuccess) {
      onSuccess(String(Date.now()));
    }
    onClose();
  };

  const handleCancel = () => {
    setName('');
    setDescription('');
    setRestrictionsByModule({});
    onClose();
  };

  const openRecordsTransfer = (moduleKey: string) => {
    setCurrentTransferModule(moduleKey);
    setTempSelectedRecords(restrictionsByModule[moduleKey]?.records || []);
    setTransferModalOpen(true);
  };

  const handleTransferChange = (nextTargetKeys: string[]) => {
    setTempSelectedRecords(nextTargetKeys);
  };

  const handleTransferConfirm = () => {
    if (currentTransferModule) {
      setRestrictionsByModule(prev => ({
        ...prev,
        [currentTransferModule]: {
          ...prev[currentTransferModule],
          tags: prev[currentTransferModule]?.tags || [],
          records: tempSelectedRecords,
          accessType: prev[currentTransferModule]?.accessType || 'all'
        }
      }));
    }
    setTransferModalOpen(false);
    setCurrentTransferModule(null);
  };

  const renderTagSelector = (moduleKey: string) => {
    const currentTags = restrictionsByModule[moduleKey]?.tags || [];
    const searchValue = tagSearchByModule[moduleKey] || '';
    const filteredTags = MOCK_TAGS.filter(t => 
      t.label.toLowerCase().includes(searchValue.toLowerCase())
    );

    return (
      <Popover
        open={tagPopoverOpen[moduleKey] || false}
        onOpenChange={(visible) => setTagPopoverOpen(prev => ({ ...prev, [moduleKey]: visible }))}
        trigger="click"
        placement="bottomLeft"
        content={
          <div style={{ width: 280 }}>
            <Input
              placeholder="Buscar etiquetas..."
              prefix={<SearchOutlined />}
              value={searchValue}
              onChange={e => setTagSearchByModule(prev => ({ ...prev, [moduleKey]: e.target.value }))}
              style={{ marginBottom: 8 }}
            />
            <div style={{ maxHeight: 200, overflowY: 'auto' }}>
              {filteredTags.map(tag => (
                <div
                  key={tag.label}
                  onClick={() => {
                    const newTags = currentTags.includes(tag.label)
                      ? currentTags.filter(t => t !== tag.label)
                      : [...currentTags, tag.label];
                    handleModuleTagsChange(moduleKey, newTags);
                  }}
                  style={{
                    padding: '6px 8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    borderRadius: 4,
                    background: currentTags.includes(tag.label) ? '#e6f4ff' : 'transparent'
                  }}
                >
                  <Tag color={tag.color} style={{ margin: 0 }}>{tag.label}</Tag>
                </div>
              ))}
            </div>
          </div>
        }
      >
        <Select
          mode="multiple"
          placeholder="Seleccionar etiquetas"
          value={currentTags}
          style={{ width: '100%' }}
          open={false}
          tagRender={({ label, closable, onClose }) => (
            <Tag color="blue" closable={closable} onClose={onClose} style={{ marginRight: 3 }}>
              {label}
            </Tag>
          )}
        />
      </Popover>
    );
  };

  return (
    <Modal
      title="Nueva regla de acceso"
      open={open}
      onCancel={handleCancel}
      onOk={handleSave}
      okText="Crear regla"
      cancelText="Cancelar"
      width={900}
      destroyOnClose
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div>
          <Text strong style={{ fontSize: 14, marginBottom: 16, display: 'block' }}>Información general</Text>
          <Row gutter={16}>
            <Col span={12}>
              <div style={{ marginBottom: 8 }}>
                <Text style={{ fontSize: 13 }}>* Nombre</Text>
              </div>
              <Input 
                placeholder="Ej: Zona Norte" 
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </Col>
            <Col span={12}>
              <div style={{ marginBottom: 8 }}>
                <Text style={{ fontSize: 13 }}>Descripción <Text type="secondary" style={{ fontSize: 11 }}>(Recomendado)</Text></Text>
              </div>
              <TextArea 
                placeholder="Describe el propósito de esta regla de acceso..." 
                value={description}
                onChange={e => setDescription(e.target.value)}
                maxLength={350}
                showCount
                rows={1}
              />
            </Col>
          </Row>
        </div>

        <div>
          <Text strong style={{ fontSize: 14 }}>Visibilidad de registros por módulo</Text>
          <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4, marginBottom: 16 }}>
            * Define qué etiquetas o registros aplican a este módulo. Si no agregas criterios, no se aplicará ninguna regla en este módulo.
          </Text>
          
          <div style={{ border: '1px solid #e8e8e8', borderRadius: 8, overflow: 'hidden' }}>
            <div style={{ padding: '12px 16px', background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
              <Row gutter={16}>
                <Col span={4}><Text type="secondary" style={{ fontSize: 13 }}>Módulo</Text></Col>
                <Col span={6}><Text type="secondary" style={{ fontSize: 13 }}>Acceso de visibilidad</Text></Col>
                <Col span={7}><Text type="secondary" style={{ fontSize: 13 }}>Limitar por etiquetas</Text></Col>
                <Col span={7}><Text type="secondary" style={{ fontSize: 13 }}>Limitar a registros específicos</Text></Col>
              </Row>
            </div>
            
            {MODULE_OPTIONS.map((mod, index) => {
              const accessType = restrictionsByModule[mod.value]?.accessType || 'all';
              const isDisabled = accessType === 'all';
              
              return (
                <div 
                  key={mod.value} 
                  style={{ 
                    padding: '12px 16px', 
                    background: '#fff',
                    borderBottom: index < MODULE_OPTIONS.length - 1 ? '1px solid #f0f0f0' : 'none'
                  }}
                >
                  <Row gutter={16} align="middle">
                    <Col span={4}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {mod.icon}
                        <Text>{mod.label}</Text>
                      </div>
                    </Col>
                    <Col span={6}>
                      <Select
                        value={accessType}
                        onChange={(val) => handleModuleAccessTypeChange(mod.value, val)}
                        style={{ width: '100%' }}
                        options={[
                          { value: 'all', label: `Todos los ${mod.label.toLowerCase()}` },
                          { value: 'show_selected', label: 'Solo seleccionados' },
                          { value: 'hide_selected', label: 'Ocultar seleccionados' }
                        ]}
                      />
                    </Col>
                    <Col span={7}>
                      {isDisabled ? (
                        <Text type="secondary">-</Text>
                      ) : (
                        renderTagSelector(mod.value)
                      )}
                    </Col>
                    <Col span={7}>
                      {isDisabled ? (
                        <Text type="secondary">-</Text>
                      ) : (
                        <div>
                          <Input
                            placeholder="Seleccionar registros..."
                            readOnly
                            onClick={() => openRecordsTransfer(mod.value)}
                            style={{ cursor: 'pointer' }}
                            value={
                              (restrictionsByModule[mod.value]?.records?.length || 0) > 0
                                ? `${restrictionsByModule[mod.value].records.length} seleccionados`
                                : ''
                            }
                            suffix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                          />
                        </div>
                      )}
                    </Col>
                  </Row>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Modal
        title={`Seleccionar ${MODULE_OPTIONS.find(m => m.value === currentTransferModule)?.label.toLowerCase() || 'registros'}`}
        open={transferModalOpen}
        onCancel={() => setTransferModalOpen(false)}
        onOk={handleTransferConfirm}
        okText="Confirmar"
        cancelText="Cancelar"
        width={700}
      >
        <Transfer
          dataSource={MOCK_RECORDS[currentTransferModule || 'units'] || []}
          titles={['Disponibles', 'Seleccionados']}
          targetKeys={tempSelectedRecords}
          onChange={handleTransferChange}
          render={item => item.title}
          showSearch
          filterOption={(inputValue, option) =>
            option.title.toLowerCase().includes(inputValue.toLowerCase())
          }
          listStyle={{ width: 280, height: 300 }}
        />
      </Modal>
    </Modal>
  );
};
