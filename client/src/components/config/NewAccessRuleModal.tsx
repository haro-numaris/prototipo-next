import React, { useState } from 'react';
import { 
  Modal, Form, Input, Select, Row, Col, Typography, Tag, Popover, Divider, message, Transfer, Cascader, Empty, Space, Button
} from 'antd';
import { 
  CarOutlined, EnvironmentOutlined, FileTextOutlined, BellOutlined, 
  BarChartOutlined, AlertOutlined, UserOutlined, SearchOutlined, RocketOutlined, DownOutlined
} from '@ant-design/icons';
import { useScopesStore } from '../../lib/scopesStore';
import { useABTest } from '../../lib/abTestContext';

const MODULES_WITHOUT_TAGS_MARZO = ['events', 'rules', 'reports', 'devices', 'commands'];

const { Text } = Typography;
const { TextArea } = Input;

const MODULE_OPTIONS = [
  { label: 'Unidades', value: 'units', icon: <CarOutlined /> },
  { label: 'Zonas', value: 'zones', icon: <EnvironmentOutlined /> },
  { label: 'Eventos', value: 'events', icon: <BellOutlined /> },
  { label: 'Reglas', value: 'rules', icon: <FileTextOutlined /> },
  { label: 'Reportes', value: 'reports', icon: <BarChartOutlined /> },
  { label: 'Dispositivos', value: 'devices', icon: <AlertOutlined /> },
  { label: 'Comandos', value: 'commands', icon: <RocketOutlined /> },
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

const COMMANDS_BY_PARSER: Record<string, Record<string, { key: string; title: string }[]>> = {
  ruptela: {
    system: [
      { key: 'rup-sys-1', title: 'reporte_cada_10_seg' },
      { key: 'rup-sys-2', title: 'nuevo_log_prueba' },
    ],
    custom: [
      { key: 'rup-my-1', title: 'prueba_para_app' },
      { key: 'rup-my-2', title: 'Prueba_de_comando' },
      { key: 'rup-my-3', title: 'prueba' },
    ]
  },
  teltonika: {
    system: [
      { key: 'tel-sys-1', title: 'getinfo' },
      { key: 'tel-sys-2', title: 'getver' },
      { key: 'tel-sys-3', title: 'getstatus' },
    ],
    custom: [
      { key: 'tel-my-1', title: 'mi_comando_teltonika' },
    ]
  },
  suntech: {
    system: [
      { key: 'sun-sys-1', title: 'status_check' },
      { key: 'sun-sys-2', title: 'config_report' },
    ],
    custom: [
      { key: 'sun-my-1', title: 'comando_personalizado_suntech' },
    ]
  }
};

const COMMAND_CASCADER_OPTIONS = [
  { value: 'ruptela', label: 'Ruptela', children: [
    { value: 'system', label: 'Sistema' },
    { value: 'custom', label: 'Mis comandos' },
  ]},
  { value: 'teltonika', label: 'Teltonika', children: [
    { value: 'system', label: 'Sistema' },
    { value: 'custom', label: 'Mis comandos' },
  ]},
  { value: 'suntech', label: 'Suntech', children: [
    { value: 'system', label: 'Sistema' },
    { value: 'custom', label: 'Mis comandos' },
  ]},
];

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
  const { version } = useABTest();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [restrictionsByModule, setRestrictionsByModule] = useState<{ [key: string]: ModuleRestriction }>({});
  const [tagSearchByModule, setTagSearchByModule] = useState<{ [key: string]: string }>({});
  const [tagPopoverOpen, setTagPopoverOpen] = useState<{ [key: string]: boolean }>({});
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [currentTransferModule, setCurrentTransferModule] = useState<string | null>(null);
  const [tempSelectedRecords, setTempSelectedRecords] = useState<string[]>([]);
  const [commandCascaderValue, setCommandCascaderValue] = useState<string[]>([]);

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

  const handleSave = async () => {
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
      status: 'active' as const,
      restrictionsByModule
    };

    const newRuleId = await addScope(newScope);
    message.success('Regla de acceso creada exitosamente');
    
    setName('');
    setDescription('');
    setRestrictionsByModule({});
    
    if (onSuccess && newRuleId) {
      onSuccess(newRuleId);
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
    setCommandCascaderValue([]);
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
          maxTagCount={1}
          maxTagPlaceholder={(omittedValues) => `+${omittedValues.length}`}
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
          <Row gutter={16}>
            <Col span={12}>
              <div style={{ marginBottom: 8 }}>
                <Text style={{ fontSize: 13 }}>* Nombre de la regla</Text>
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
          <Text strong style={{ fontSize: 14, marginBottom: 16, display: 'block' }}>Acceso</Text>
          
          <div style={{ border: '1px solid #e8e8e8', borderRadius: 8, overflow: 'hidden' }}>
            <div style={{ padding: '12px 16px', background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
              <Row gutter={16}>
                <Col span={4}><Text type="secondary" style={{ fontSize: 13 }}>Módulo</Text></Col>
                <Col span={6}><Text type="secondary" style={{ fontSize: 13 }}>Acceso</Text></Col>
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
                      {isDisabled || (version === 'marzo' && MODULES_WITHOUT_TAGS_MARZO.includes(mod.value)) ? (
                        <Text type="secondary">-</Text>
                      ) : (
                        renderTagSelector(mod.value)
                      )}
                    </Col>
                    <Col span={7}>
                      {isDisabled ? (
                        <Text type="secondary">-</Text>
                      ) : (
                        <div
                          onClick={() => openRecordsTransfer(mod.value)}
                          style={{ 
                            cursor: 'pointer',
                            border: '1px solid #d9d9d9',
                            borderRadius: 6,
                            padding: '4px 11px',
                            minHeight: 32,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: '#fff'
                          }}
                        >
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, flex: 1 }}>
                            {(() => {
                              const records = restrictionsByModule[mod.value]?.records || [];
                              if (records.length === 0) {
                                return <Text type="secondary" style={{ fontSize: 14 }}>Seleccionar registros...</Text>;
                              }
                              const displayRecords = records.slice(0, 2);
                              const remaining = records.length - 2;
                              return (
                                <>
                                  {displayRecords.map((record: string) => (
                                    <Tag key={record} color="blue" style={{ margin: 0 }}>{record}</Tag>
                                  ))}
                                  {remaining > 0 && (
                                    <Tag style={{ margin: 0, background: '#f5f5f5', border: '1px solid #d9d9d9' }}>+{remaining}</Tag>
                                  )}
                                </>
                              );
                            })()}
                          </div>
                          <DownOutlined style={{ color: '#bfbfbf', marginLeft: 8 }} />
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
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text type="secondary">
              {MODULE_OPTIONS.find(m => m.value === currentTransferModule)?.label || ''} seleccionados: {tempSelectedRecords.length}
            </Text>
            <Space size={16}>
              <Button onClick={() => setTransferModalOpen(false)}>Cancelar</Button>
              <Button type="primary" onClick={handleTransferConfirm}>Guardar</Button>
            </Space>
          </div>
        }
        width={800}
      >
        {currentTransferModule === 'commands' ? (
          <>
            <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
              Selecciona los registros que deseas incluir en esta regla de acceso.
            </Text>
            <div style={{ display: 'flex', gap: 24 }}>
              <div style={{ flex: 1, border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <Text>
                    {commandCascaderValue.length === 2 
                      ? (COMMANDS_BY_PARSER[commandCascaderValue[0]]?.[commandCascaderValue[1]] || []).filter(cmd => !tempSelectedRecords.includes(cmd.key)).length 
                      : 0} Disponibles
                  </Text>
                </div>
                <Divider style={{ margin: 0 }} />
                <div style={{ padding: '8px 12px' }}>
                  <Cascader
                    options={COMMAND_CASCADER_OPTIONS}
                    value={commandCascaderValue}
                    onChange={(value) => setCommandCascaderValue(value as string[])}
                    placeholder="Selecciona parser y tipo"
                    style={{ width: '100%' }}
                    size="middle"
                    expandTrigger="click"
                  />
                </div>
                <div style={{ height: 300, overflow: 'auto' }}>
                  {commandCascaderValue.length === 2 ? (
                    <>
                      {(COMMANDS_BY_PARSER[commandCascaderValue[0]]?.[commandCascaderValue[1]] || [])
                        .filter(cmd => !tempSelectedRecords.includes(cmd.key))
                        .map(cmd => (
                          <div 
                            key={cmd.key} 
                            onClick={() => setTempSelectedRecords([...tempSelectedRecords, cmd.key])}
                            style={{ 
                              padding: '8px 12px', 
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            <div style={{ width: 16, height: 16, border: '1px solid #d9d9d9', borderRadius: 4 }} />
                            <Text style={{ color: '#1867FF' }}>{cmd.title}</Text>
                          </div>
                        ))}
                      {(COMMANDS_BY_PARSER[commandCascaderValue[0]]?.[commandCascaderValue[1]] || [])
                        .filter(cmd => !tempSelectedRecords.includes(cmd.key)).length === 0 && (
                        <div style={{ padding: 40, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No hay datos" />
                        </div>
                      )}
                    </>
                  ) : (
                    <div style={{ padding: 40, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No hay datos" />
                    </div>
                  )}
                </div>
              </div>
              <div style={{ flex: 1, border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <Text>{tempSelectedRecords.length} Seleccionados</Text>
                </div>
                <Divider style={{ margin: 0 }} />
                <div style={{ padding: '8px 12px' }}>
                  <Input placeholder="Buscar..." prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />} />
                </div>
                <div style={{ height: 300, overflow: 'auto' }}>
                  {tempSelectedRecords.length > 0 ? (
                    <>
                      {COMMAND_CASCADER_OPTIONS.flatMap(parser => 
                        Object.entries(COMMANDS_BY_PARSER[parser.value] || {}).flatMap(([_, cmds]) => 
                          cmds.filter(cmd => tempSelectedRecords.includes(cmd.key))
                        )
                      ).map(cmd => (
                        <div 
                          key={cmd.key} 
                          onClick={() => setTempSelectedRecords(tempSelectedRecords.filter(k => k !== cmd.key))}
                          style={{ 
                            padding: '8px 12px', 
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <div style={{ width: 16, height: 16, border: '1px solid #d9d9d9', borderRadius: 4 }} />
                          <Text style={{ color: '#1867FF' }}>{cmd.title}</Text>
                        </div>
                      ))}
                    </>
                  ) : (
                    <div style={{ padding: 40, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No hay datos" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
              Selecciona los registros que deseas incluir en esta regla de acceso.
            </Text>
            <div style={{ display: 'flex', gap: 24 }}>
              <div style={{ flex: 1, border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <Text>
                    {(MOCK_RECORDS[currentTransferModule || 'units'] || []).filter(r => !tempSelectedRecords.includes(r.key)).length} Disponibles
                  </Text>
                </div>
                <Divider style={{ margin: 0 }} />
                <div style={{ padding: '8px 12px' }}>
                  <Input placeholder="Buscar..." prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />} />
                </div>
                <div style={{ height: 300, overflow: 'auto' }}>
                  {(MOCK_RECORDS[currentTransferModule || 'units'] || [])
                    .filter(r => !tempSelectedRecords.includes(r.key)).length > 0 ? (
                    <>
                      {(MOCK_RECORDS[currentTransferModule || 'units'] || [])
                        .filter(r => !tempSelectedRecords.includes(r.key))
                        .map(record => (
                          <div 
                            key={record.key} 
                            onClick={() => setTempSelectedRecords([...tempSelectedRecords, record.key])}
                            style={{ 
                              padding: '8px 12px', 
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            <div style={{ width: 16, height: 16, border: '1px solid #d9d9d9', borderRadius: 4 }} />
                            <Text style={{ color: '#1867FF' }}>{record.title}</Text>
                          </div>
                        ))}
                    </>
                  ) : (
                    <div style={{ padding: 40, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No hay datos" />
                    </div>
                  )}
                </div>
              </div>
              <div style={{ flex: 1, border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <Text>{tempSelectedRecords.length} Seleccionados</Text>
                </div>
                <Divider style={{ margin: 0 }} />
                <div style={{ padding: '8px 12px' }}>
                  <Input placeholder="Buscar..." prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />} />
                </div>
                <div style={{ height: 300, overflow: 'auto' }}>
                  {tempSelectedRecords.length > 0 ? (
                    <>
                      {(MOCK_RECORDS[currentTransferModule || 'units'] || [])
                        .filter(r => tempSelectedRecords.includes(r.key))
                        .map(record => (
                          <div 
                            key={record.key} 
                            onClick={() => setTempSelectedRecords(tempSelectedRecords.filter(k => k !== record.key))}
                            style={{ 
                              padding: '8px 12px', 
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            <div style={{ width: 16, height: 16, border: '1px solid #d9d9d9', borderRadius: 4 }} />
                            <Text style={{ color: '#1867FF' }}>{record.title}</Text>
                          </div>
                        ))}
                    </>
                  ) : (
                    <div style={{ padding: 40, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No hay datos" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </Modal>
    </Modal>
  );
};
